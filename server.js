const express = require('express');
const http = require('http');
const socketIO = require('socket.io');
const { spawn } = require('child_process');
const path = require('path');

const app = express();
const server = http.createServer(app);
const io = socketIO(server, {
    cors: {
        origin: "*",
        methods: ["GET", "POST"]
    }
});

const PORT = process.env.PORT || 3000;

// Python executable path (using virtual environment)
const PYTHON_PATH = path.join(__dirname, '.venv', 'Scripts', 'python.exe');

// Store active rooms and users
const rooms = new Map();
const users = new Map();

// Serve static files
app.use(express.static('public'));

// Socket.IO connection handling
io.on('connection', (socket) => {
    console.log('New client connected:', socket.id);
    
    // Send current user their ID
    socket.emit('your-id', socket.id);
    
    let pythonProcess = null;

    // Handle audio stream
    socket.on('audio-stream', (data) => {
        const { audioData, sourceLang, targetLang } = data;
        
        console.log(`Received audio data from ${socket.id}`);
        console.log(`Translation: ${sourceLang} -> ${targetLang}`);
        console.log(`Audio data length: ${audioData ? audioData.length : 0}`);

        // Spawn Python process for speech recognition and translation
        pythonProcess = spawn(PYTHON_PATH, [
            'translator.py',
            sourceLang || 'en',
            targetLang || 'es'
        ], {
            stdio: ['pipe', 'pipe', 'pipe']
        });

        // Send audio data to Python process (base64)
        if (audioData) {
            pythonProcess.stdin.write(audioData + '\n');
            pythonProcess.stdin.end();
        } else {
            console.error('No audio data received');
            socket.emit('translation-error', { error: 'No audio data received' });
            return;
        }

        let outputData = '';
        
        // Receive recognized text from Python
        pythonProcess.stdout.on('data', (data) => {
            outputData += data.toString();
        });
        
        pythonProcess.stdout.on('end', () => {
            try {
                const result = JSON.parse(outputData.trim());
                console.log('Translation result:', result);
                socket.emit('translation-result', result);
            } catch (error) {
                console.error('Error parsing Python output:', error);
                console.error('Raw output:', outputData);
                socket.emit('translation-error', { error: 'Failed to parse translation result' });
            }
        });

        // Handle errors
        pythonProcess.stderr.on('data', (data) => {
            console.error('Python error:', data.toString());
            socket.emit('translation-error', { error: data.toString() });
        });

        pythonProcess.on('close', (code) => {
            console.log(`Python process exited with code ${code}`);
        });
    });

    // Handle text translation (alternative mode)
    socket.on('translate-text', (data) => {
        const { text, sourceLang, targetLang } = data;
        
        const pythonProcess = spawn(PYTHON_PATH, [
            'text_translator.py',
            text,
            sourceLang || 'en',
            targetLang || 'es'
        ]);

        pythonProcess.stdout.on('data', (data) => {
            try {
                const result = JSON.parse(data.toString());
                socket.emit('text-translation-result', result);
            } catch (error) {
                console.error('Error parsing Python output:', error);
            }
        });

        pythonProcess.stderr.on('data', (data) => {
            console.error('Python error:', data.toString());
        });
    });

    // WebRTC Signaling for Audio Calls
    socket.on('join-room', (data) => {
        const { roomId, username, language, targetLanguage } = data;
        
        socket.join(roomId);
        
        // Store user info
        users.set(socket.id, {
            username: username || `User_${socket.id.substring(0, 4)}`,
            language: language || 'en',
            targetLanguage: targetLanguage || 'en',
            roomId: roomId
        });
        
        // Initialize room if it doesn't exist
        if (!rooms.has(roomId)) {
            rooms.set(roomId, new Set());
        }
        
        rooms.get(roomId).add(socket.id);
        
        // Get all users in room
        const roomUsers = Array.from(rooms.get(roomId)).map(id => ({
            id,
            ...users.get(id)
        }));
        
        console.log(`User ${socket.id} joined room ${roomId}`);
        console.log(`Room ${roomId} now has ${roomUsers.length} users`);
        
        // Notify all users in room about new user
        io.to(roomId).emit('user-joined', {
            userId: socket.id,
            username: users.get(socket.id).username,
            language: users.get(socket.id).language,
            roomUsers: roomUsers
        });
        
        // Send current room users to the new user
        socket.emit('room-users', roomUsers);
    });

    socket.on('leave-room', (roomId) => {
        leaveRoom(socket, roomId);
    });

    // WebRTC Signaling
    socket.on('offer', (data) => {
        const { offer, to } = data;
        console.log(`Sending offer from ${socket.id} to ${to}`);
        io.to(to).emit('offer', {
            offer,
            from: socket.id,
            username: users.get(socket.id)?.username
        });
    });

    socket.on('answer', (data) => {
        const { answer, to } = data;
        console.log(`Sending answer from ${socket.id} to ${to}`);
        io.to(to).emit('answer', {
            answer,
            from: socket.id
        });
    });

    socket.on('ice-candidate', (data) => {
        const { candidate, to } = data;
        io.to(to).emit('ice-candidate', {
            candidate,
            from: socket.id
        });
    });

    // Real-time audio chunk translation
    socket.on('audio-chunk', (data) => {
        const { audioData, roomId, sourceLang } = data;
        const user = users.get(socket.id);
        
        if (!user) return;
        
        // Broadcast audio chunk to other users in room
        socket.to(roomId).emit('remote-audio-chunk', {
            audioData,
            from: socket.id,
            username: user.username
        });
        
        // Process for translation (optional - for captions)
        if (audioData && audioData.length > 1000) { // Only process substantial chunks
            processAudioForCaption(socket, audioData, sourceLang, user.language, roomId);
        }
    });

    // Send text caption during call
    socket.on('send-caption', (data) => {
        const { text, roomId, language } = data;
        const user = users.get(socket.id);
        
        socket.to(roomId).emit('caption-received', {
            text,
            from: socket.id,
            username: user?.username,
            language
        });
    });

    // Handle transcription request
    socket.on('transcribe-audio', (data) => {
        const { audioData, language, roomId, username } = data;
        const user = users.get(socket.id);
        
        if (!user || !audioData) return;
        
        console.log(`Transcribing audio for ${username} in ${language}`);
        
        // Spawn Python process for speech recognition
        const pythonProcess = spawn(PYTHON_PATH, [
            'transcribe.py',
            language || 'en'
        ], {
            stdio: ['pipe', 'pipe', 'pipe']
        });

        pythonProcess.stdin.write(audioData + '\n');
        pythonProcess.stdin.end();

        let outputData = '';
        
        pythonProcess.stdout.on('data', (data) => {
            outputData += data.toString();
        });
        
        pythonProcess.stdout.on('end', () => {
            try {
                const result = JSON.parse(outputData.trim());
                if (result.success && result.text) {
                    const originalText = result.text;
                    
                    // Get all users in the room
                    if (rooms.has(roomId)) {
                        rooms.get(roomId).forEach(userId => {
                            const targetUser = users.get(userId);
                            if (!targetUser) return;
                            
                            // If target language is same as source, send original
                            if (targetUser.targetLanguage === language) {
                                io.to(userId).emit('transcription-result', {
                                    success: true,
                                    text: originalText,
                                    originalText: originalText,
                                    language: language,
                                    username: username,
                                    userId: socket.id,
                                    isTranslated: false
                                });
                            } else {
                                // Translate to user's target language
                                translateText(originalText, language, targetUser.targetLanguage, (translatedText) => {
                                    io.to(userId).emit('transcription-result', {
                                        success: true,
                                        text: translatedText,
                                        originalText: originalText,
                                        language: targetUser.targetLanguage,
                                        sourceLanguage: language,
                                        username: username,
                                        userId: socket.id,
                                        isTranslated: true
                                    });
                                });
                            }
                        });
                    }
                }
            } catch (error) {
                console.error('Error parsing transcription:', error);
            }
        });

        pythonProcess.stderr.on('data', (data) => {
            console.error('Transcription error:', data.toString());
        });
    });

    socket.on('disconnect', () => {
        console.log('Client disconnected:', socket.id);
        
        // Leave all rooms
        const user = users.get(socket.id);
        if (user && user.roomId) {
            leaveRoom(socket, user.roomId);
        }
        
        users.delete(socket.id);
    });
});

// Helper function to translate text
function translateText(text, sourceLang, targetLang, callback) {
    console.log(`Translating "${text}" from ${sourceLang} to ${targetLang}`);
    
    const pythonProcess = spawn(PYTHON_PATH, [
        'text_translator.py',
        text,
        sourceLang,
        targetLang
    ], {
        stdio: ['pipe', 'pipe', 'pipe']
    });

    let outputData = '';
    
    pythonProcess.stdout.on('data', (data) => {
        outputData += data.toString();
    });
    
    pythonProcess.stdout.on('end', () => {
        try {
            const result = JSON.parse(outputData.trim());
            if (result.success) {
                callback(result.translated_text);
            } else {
                console.error('Translation error:', result.error);
                callback(text); // Return original text on error
            }
        } catch (error) {
            console.error('Error parsing translation:', error);
            callback(text); // Return original text on error
        }
    });

    pythonProcess.stderr.on('data', (data) => {
        console.error('Translation process error:', data.toString());
    });
    
    pythonProcess.on('error', (error) => {
        console.error('Failed to start translation process:', error);
        callback(text); // Return original text on error
    });
}

// Helper function to leave room
function leaveRoom(socket, roomId) {
    if (rooms.has(roomId)) {
        rooms.get(roomId).delete(socket.id);
        
        const user = users.get(socket.id);
        
        // Notify others in room
        socket.to(roomId).emit('user-left', {
            userId: socket.id,
            username: user?.username
        });
        
        // Remove empty rooms
        if (rooms.get(roomId).size === 0) {
            rooms.delete(roomId);
            console.log(`Room ${roomId} deleted (empty)`);
        } else {
            console.log(`User ${socket.id} left room ${roomId}. ${rooms.get(roomId).size} users remaining`);
        }
        
        socket.leave(roomId);
    }
}

// Process audio chunk for live captions
function processAudioForCaption(socket, audioData, sourceLang, targetLang, roomId) {
    const pythonProcess = spawn(PYTHON_PATH, [
        'translator.py',
        sourceLang || 'en',
        targetLang || 'en'
    ], {
        stdio: ['pipe', 'pipe', 'pipe']
    });

    pythonProcess.stdin.write(audioData + '\n');
    pythonProcess.stdin.end();

    let outputData = '';
    
    pythonProcess.stdout.on('data', (data) => {
        outputData += data.toString();
    });
    
    pythonProcess.stdout.on('end', () => {
        try {
            const result = JSON.parse(outputData.trim());
            if (result.success) {
                // Send caption to room
                socket.to(roomId).emit('live-caption', {
                    original: result.original_text,
                    translated: result.translated_text,
                    from: socket.id,
                    username: users.get(socket.id)?.username
                });
            }
        } catch (error) {
            // Silently fail for captions
        }
    });

    pythonProcess.stderr.on('data', (data) => {
        console.error('Caption error:', data.toString());
    });
}

server.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
    console.log(`Visit http://localhost:${PORT} to use the voice translator`);
});
