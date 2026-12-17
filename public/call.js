// Socket.IO connection
const socket = io('https://glorious-moccasin-romantic.ngrok-free.app');

// DOM elements
const lobby = document.getElementById('lobby');
const callRoom = document.getElementById('callRoom');
const joinBtn = document.getElementById('joinBtn');
const usernameInput = document.getElementById('username');
const roomIdInput = document.getElementById('roomId');
const myLanguageSelect = document.getElementById('myLanguage');
const targetLanguageSelect = document.getElementById('targetLanguage');
const currentRoomSpan = document.getElementById('currentRoom');
const callStatusSpan = document.getElementById('callStatus');
const statusMessage = document.getElementById('statusMessage');
const muteBtn = document.getElementById('muteBtn');
const transcribeBtn = document.getElementById('transcribeBtn');
const endCallBtn = document.getElementById('endCallBtn');
const captionsDiv = document.getElementById('captions');
const localUserName = document.getElementById('localUserName');
const localUserLang = document.getElementById('localUserLang');
const remoteUserName = document.getElementById('remoteUserName');
const remoteUserLang = document.getElementById('remoteUserLang');
const localAudioIndicator = document.getElementById('localAudioIndicator');
const remoteAudioIndicator = document.getElementById('remoteAudioIndicator');

// State
let myId = null;
let currentRoomId = null;
let myUsername = null;
let myLanguage = 'en';
let targetLanguage = 'en';
let isMuted = false;
let isTranscribing = false;
let localStream = null;
let peerConnections = new Map();
let remoteAudioElement = null;
let transcriptionInterval = null;
let audioChunksForTranscription = [];
let audioContext = null;
let audioProcessor = null;

// WebRTC configuration
const configuration = {
    iceServers: [
        { urls: 'stun:stun.l.google.com:19302' },
        { urls: 'stun:stun1.l.google.com:19302' }
    ]
};

// Generate random room ID
roomIdInput.value = Math.random().toString(36).substring(2, 8).toUpperCase();

// Socket event handlers
socket.on('your-id', (id) => {
    myId = id;
    console.log('My ID:', myId);
});

socket.on('room-users', (users) => {
    console.log('Room users:', users);
    updateRoomUsers(users);
});

socket.on('user-joined', (data) => {
    console.log('User joined:', data);
    statusMessage.textContent = `${data.username} joined the call`;
    addCaption(`${data.username} joined the room`, 'system');
    
    updateRoomUsers(data.roomUsers);
    
    // If this is another user, initiate call
    if (data.userId !== myId) {
        createPeerConnection(data.userId, true);
    }
});

socket.on('user-left', (data) => {
    console.log('User left:', data);
    statusMessage.textContent = `${data.username} left the call`;
    addCaption(`${data.username} left the room`, 'system');
    
    // Close peer connection
    if (peerConnections.has(data.userId)) {
        peerConnections.get(data.userId).close();
        peerConnections.delete(data.userId);
    }
    
    // Update UI
    remoteUserName.textContent = 'Waiting...';
    remoteUserLang.textContent = '-';
    remoteAudioIndicator.classList.remove('speaking');
});

socket.on('offer', async (data) => {
    console.log('Received offer from:', data.from);
    const pc = createPeerConnection(data.from, false);
    
    await pc.setRemoteDescription(new RTCSessionDescription(data.offer));
    const answer = await pc.createAnswer();
    await pc.setLocalDescription(answer);
    
    socket.emit('answer', {
        answer: answer,
        to: data.from
    });
});

socket.on('answer', async (data) => {
    console.log('Received answer from:', data.from);
    const pc = peerConnections.get(data.from);
    if (pc) {
        await pc.setRemoteDescription(new RTCSessionDescription(data.answer));
    }
});

socket.on('ice-candidate', async (data) => {
    const pc = peerConnections.get(data.from);
    if (pc && data.candidate) {
        await pc.addIceCandidate(new RTCIceCandidate(data.candidate));
    }
});

socket.on('live-caption', (data) => {
    addCaption(`${data.username}: ${data.original}`, 'transcription');
    if (data.translated && data.translated !== data.original) {
        addCaption(`Translation: ${data.translated}`, 'translation');
    }
});

socket.on('transcription-result', (data) => {
    if (data.success && data.text) {
        const speaker = data.userId === myId ? 'You' : data.username;
        
        if (data.isTranslated) {
            // Show translated text with indication
            addCaption(`${speaker}: ${data.text}`, 'translation');
            
            // Optionally show original text in smaller font
            if (data.originalText !== data.text) {
                addCaption(`  (Original: ${data.originalText})`, 'original');
            }
        } else {
            // Show original text
            addCaption(`${speaker}: ${data.text}`, 'transcription');
        }
    }
});

// Join room button
joinBtn.addEventListener('click', async () => {
    myUsername = usernameInput.value.trim() || 'User';
    currentRoomId = roomIdInput.value.trim() || Math.random().toString(36).substring(2, 8);
    myLanguage = myLanguageSelect.value;
    targetLanguage = targetLanguageSelect.value;
    
    // Get microphone access
    try {
        localStream = await navigator.mediaDevices.getUserMedia({ 
            audio: {
                echoCancellation: true,
                noiseSuppression: true,
                autoGainControl: true
            } 
        });
        
        console.log('Got local stream');
        
        // Join room
        socket.emit('join-room', {
            roomId: currentRoomId,
            username: myUsername,
            language: myLanguage,
            targetLanguage: targetLanguage
        });
        
        // Update UI
        lobby.classList.add('hidden');
        callRoom.classList.add('active');
        currentRoomSpan.textContent = currentRoomId;
        localUserName.textContent = myUsername;
        localUserLang.textContent = getLanguageName(myLanguage);
        callStatusSpan.textContent = 'In Call';
        
        // Setup audio visualization
        setupAudioVisualization();
        
    } catch (error) {
        console.error('Error accessing microphone:', error);
        alert('Cannot access microphone. Please grant permission and try again.');
    }
});

// Mute button
muteBtn.addEventListener('click', () => {
    if (localStream) {
        isMuted = !isMuted;
        localStream.getAudioTracks().forEach(track => {
            track.enabled = !isMuted;
        });
        
        muteBtn.classList.toggle('muted');
        muteBtn.textContent = isMuted ? '🔇' : '🎤';
        localAudioIndicator.textContent = isMuted ? '🔇' : '🎤';
        
        if (isMuted) {
            localAudioIndicator.classList.remove('speaking');
        }
    }
});

// Transcribe button
transcribeBtn.addEventListener('click', () => {
    isTranscribing = !isTranscribing;
    
    if (isTranscribing) {
        startTranscription();
        transcribeBtn.classList.add('active');
        transcribeBtn.title = 'Stop Transcription';
        addCaption('🎙️ Transcription started', 'system');
    } else {
        stopTranscription();
        transcribeBtn.classList.remove('active');
        transcribeBtn.title = 'Start Transcription';
        addCaption('⏸️ Transcription stopped', 'system');
    }
});

// End call button
endCallBtn.addEventListener('click', () => {
    endCall();
});

// Create peer connection
function createPeerConnection(remoteId, isInitiator) {
    console.log('Creating peer connection with:', remoteId, 'Initiator:', isInitiator);
    
    const pc = new RTCPeerConnection(configuration);
    peerConnections.set(remoteId, pc);
    
    // Add local stream
    if (localStream) {
        localStream.getTracks().forEach(track => {
            pc.addTrack(track, localStream);
        });
    }
    
    // Handle remote stream
    pc.ontrack = (event) => {
        console.log('Received remote track');
        
        if (!remoteAudioElement) {
            remoteAudioElement = new Audio();
            remoteAudioElement.autoplay = true;
        }
        
        remoteAudioElement.srcObject = event.streams[0];
        remoteAudioIndicator.textContent = '🔊';
        remoteAudioIndicator.classList.add('speaking');
        
        statusMessage.textContent = 'Connected! You can now talk.';
        callStatusSpan.textContent = 'Connected';
    };
    
    // Handle ICE candidates
    pc.onicecandidate = (event) => {
        if (event.candidate) {
            socket.emit('ice-candidate', {
                candidate: event.candidate,
                to: remoteId
            });
        }
    };
    
    // Handle connection state
    pc.onconnectionstatechange = () => {
        console.log('Connection state:', pc.connectionState);
        if (pc.connectionState === 'connected') {
            callStatusSpan.textContent = 'Connected';
            statusMessage.textContent = 'Connected! You can now talk.';
        } else if (pc.connectionState === 'disconnected' || pc.connectionState === 'failed') {
            callStatusSpan.textContent = 'Disconnected';
            statusMessage.textContent = 'Connection lost. Trying to reconnect...';
        }
    };
    
    // If initiator, create offer
    if (isInitiator) {
        createOffer(pc, remoteId);
    }
    
    return pc;
}

// Create and send offer
async function createOffer(pc, remoteId) {
    try {
        const offer = await pc.createOffer();
        await pc.setLocalDescription(offer);
        
        socket.emit('offer', {
            offer: offer,
            to: remoteId
        });
    } catch (error) {
        console.error('Error creating offer:', error);
    }
}

// Setup audio visualization
function setupAudioVisualization() {
    const audioContext = new (window.AudioContext || window.webkitAudioContext)();
    const analyser = audioContext.createAnalyser();
    const microphone = audioContext.createMediaStreamSource(localStream);
    
    analyser.fftSize = 256;
    microphone.connect(analyser);
    
    const dataArray = new Uint8Array(analyser.frequencyBinCount);
    
    function checkAudioLevel() {
        analyser.getByteFrequencyData(dataArray);
        const average = dataArray.reduce((a, b) => a + b) / dataArray.length;
        
        if (average > 30 && !isMuted) {
            localAudioIndicator.classList.add('speaking');
        } else {
            localAudioIndicator.classList.remove('speaking');
        }
        
        requestAnimationFrame(checkAudioLevel);
    }
    
    checkAudioLevel();
}

// Start transcription
function startTranscription() {
    if (!localStream) return;
    
    // Create audio context for processing
    audioContext = new (window.AudioContext || window.webkitAudioContext)({ sampleRate: 16000 });
    const source = audioContext.createMediaStreamSource(localStream);
    audioProcessor = audioContext.createScriptProcessor(4096, 1, 1);
    
    audioChunksForTranscription = [];
    
    audioProcessor.onaudioprocess = (e) => {
        if (!isTranscribing || isMuted) return;
        
        const inputData = e.inputBuffer.getChannelData(0);
        audioChunksForTranscription.push(new Float32Array(inputData));
    };
    
    source.connect(audioProcessor);
    audioProcessor.connect(audioContext.destination);
    
    // Send audio chunks every 3 seconds for transcription
    transcriptionInterval = setInterval(() => {
        if (audioChunksForTranscription.length > 0 && !isMuted) {
            sendAudioForTranscription();
        }
    }, 3000);
}

// Stop transcription
function stopTranscription() {
    if (transcriptionInterval) {
        clearInterval(transcriptionInterval);
        transcriptionInterval = null;
    }
    
    if (audioProcessor) {
        audioProcessor.disconnect();
        audioProcessor = null;
    }
    
    if (audioContext && audioContext.state !== 'closed') {
        audioContext.close();
        audioContext = null;
    }
    
    audioChunksForTranscription = [];
}

// Send audio for transcription
function sendAudioForTranscription() {
    if (audioChunksForTranscription.length === 0) return;
    
    // Combine all audio chunks
    let totalLength = 0;
    audioChunksForTranscription.forEach(chunk => {
        totalLength += chunk.length;
    });
    
    const combinedAudio = new Float32Array(totalLength);
    let offset = 0;
    audioChunksForTranscription.forEach(chunk => {
        combinedAudio.set(chunk, offset);
        offset += chunk.length;
    });
    
    // Convert Float32Array to Int16Array (PCM 16-bit)
    const pcmData = new Int16Array(combinedAudio.length);
    for (let i = 0; i < combinedAudio.length; i++) {
        const s = Math.max(-1, Math.min(1, combinedAudio[i]));
        pcmData[i] = s < 0 ? s * 0x8000 : s * 0x7FFF;
    }
    
    // Create WAV blob
    const wavBlob = createWavBlob(pcmData, 16000);
    
    // Convert to base64
    const reader = new FileReader();
    reader.readAsDataURL(wavBlob);
    reader.onloadend = () => {
        const base64Audio = reader.result.split(',')[1];
        
        // Send to server for transcription
        socket.emit('transcribe-audio', {
            audioData: base64Audio,
            language: myLanguage,
            roomId: currentRoomId,
            username: myUsername
        });
    };
    
    // Clear chunks
    audioChunksForTranscription = [];
}

// Create WAV blob from PCM data
function createWavBlob(samples, sampleRate) {
    const buffer = new ArrayBuffer(44 + samples.length * 2);
    const view = new DataView(buffer);
    
    // WAV header
    writeString(view, 0, 'RIFF');
    view.setUint32(4, 36 + samples.length * 2, true);
    writeString(view, 8, 'WAVE');
    writeString(view, 12, 'fmt ');
    view.setUint32(16, 16, true);
    view.setUint16(20, 1, true);
    view.setUint16(22, 1, true);
    view.setUint32(24, sampleRate, true);
    view.setUint32(28, sampleRate * 2, true);
    view.setUint16(32, 2, true);
    view.setUint16(34, 16, true);
    writeString(view, 36, 'data');
    view.setUint32(40, samples.length * 2, true);
    
    let offset = 44;
    for (let i = 0; i < samples.length; i++) {
        view.setInt16(offset, samples[i], true);
        offset += 2;
    }
    
    return new Blob([view], { type: 'audio/wav' });
}

// Helper function to write strings to DataView
function writeString(view, offset, string) {
    for (let i = 0; i < string.length; i++) {
        view.setUint8(offset + i, string.charCodeAt(i));
    }
}

// Update room users
function updateRoomUsers(users) {
    const otherUsers = users.filter(u => u.id !== myId);
    
    if (otherUsers.length > 0) {
        const remoteUser = otherUsers[0];
        remoteUserName.textContent = remoteUser.username;
        remoteUserLang.textContent = getLanguageName(remoteUser.language);
    } else {
        remoteUserName.textContent = 'Waiting...';
        remoteUserLang.textContent = '-';
    }
}

// Add caption
function addCaption(text, type = 'normal') {
    const caption = document.createElement('div');
    caption.className = 'caption';
    
    const timestamp = new Date().toLocaleTimeString();
    
    let style = '';
    let prefix = '';
    
    if (type === 'system') {
        style = 'color: #FFA500;';
    } else if (type === 'translation') {
        style = 'color: #4CAF50; font-weight: 500;';
        prefix = '🌐 ';
    } else if (type === 'transcription') {
        style = 'color: #2196F3;';
    } else if (type === 'original') {
        style = 'color: #999; font-size: 0.85em; font-style: italic;';
    }
    
    caption.innerHTML = `
        <div class="caption-header">${timestamp}</div>
        <div class="caption-text" style="${style}">${prefix}${text}</div>
    `;
    
    // Remove waiting message if exists
    const waiting = captionsDiv.querySelector('.waiting');
    if (waiting) {
        waiting.remove();
    }
    
    captionsDiv.appendChild(caption);
    captionsDiv.scrollTop = captionsDiv.scrollHeight;
    
    // Keep only last 10 captions
    while (captionsDiv.children.length > 10) {
        captionsDiv.removeChild(captionsDiv.firstChild);
    }
}

// Get language name
function getLanguageName(code) {
    const languages = {
        'en': 'English',
        'es': 'Spanish',
        'fr': 'French',
        'de': 'German',
        'it': 'Italian',
        'pt': 'Portuguese',
        'ru': 'Russian',
        'zh-CN': 'Chinese',
        'ja': 'Japanese',
        'ko': 'Korean',
        'ar': 'Arabic',
        'hi': 'Hindi'
    };
    return languages[code] || code;
}

// End call
function endCall() {
    // Close all peer connections
    peerConnections.forEach(pc => pc.close());
    peerConnections.clear();
    
    // Stop local stream
    if (localStream) {
        localStream.getTracks().forEach(track => track.stop());
        localStream = null;
    }
    
    // Stop remote audio
    if (remoteAudioElement) {
        remoteAudioElement.srcObject = null;
        remoteAudioElement = null;
    }
    
    // Leave room
    socket.emit('leave-room', currentRoomId);
    
    // Reset UI
    callRoom.classList.remove('active');
    lobby.classList.remove('hidden');
    
    // Generate new room ID
    roomIdInput.value = Math.random().toString(36).substring(2, 8).toUpperCase();
    
    // Stop transcription if active
    if (isTranscribing) {
        stopTranscription();
        isTranscribing = false;
        transcribeBtn.classList.remove('active');
    }
    
    // Reset state
    currentRoomId = null;
    isMuted = false;
    muteBtn.classList.remove('muted');
    muteBtn.textContent = '🎤';
    
    captionsDiv.innerHTML = '<div class="waiting">Live captions will appear here...</div>';
}

// Cleanup on page unload
window.addEventListener('beforeunload', () => {
    endCall();
});
