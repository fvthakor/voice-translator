const express = require('express');
const http = require('http');
const socketIO = require('socket.io');
const { spawn } = require('child_process');
const path = require('path');

const app = express();
const server = http.createServer(app);
const io = socketIO(server);

const PORT = process.env.PORT || 3000;

// Python executable path (using virtual environment)
const PYTHON_PATH = path.join(__dirname, '.venv', 'Scripts', 'python.exe');

// Serve static files
app.use(express.static('public'));

// Socket.IO connection handling
io.on('connection', (socket) => {
    console.log('New client connected:', socket.id);
    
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

    socket.on('disconnect', () => {
        console.log('Client disconnected:', socket.id);
        if (pythonProcess) {
            pythonProcess.kill();
        }
    });
});

server.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
    console.log(`Visit http://localhost:${PORT} to use the voice translator`);
});
