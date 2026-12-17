// Socket.IO connection
const socket = io('https://glorious-moccasin-romantic.ngrok-free.app');

// DOM elements
const recordBtn = document.getElementById('recordBtn');
const statusText = document.getElementById('statusText');
const resultsDiv = document.getElementById('results');
const sourceLangSelect = document.getElementById('sourceLang');
const targetLangSelect = document.getElementById('targetLang');
const connectionStatus = document.getElementById('connectionStatus');
const voiceModeBtn = document.getElementById('voiceModeBtn');
const textModeBtn = document.getElementById('textModeBtn');
const voiceMode = document.getElementById('voiceMode');
const textMode = document.getElementById('textMode');
const textInput = document.getElementById('textInput');
const translateTextBtn = document.getElementById('translateTextBtn');

// Recording state
let isRecording = false;
let mediaRecorder;
let audioChunks = [];
let currentMode = 'voice';

// Mode switching
voiceModeBtn.addEventListener('click', () => {
    currentMode = 'voice';
    voiceMode.style.display = 'block';
    textMode.style.display = 'none';
    voiceModeBtn.classList.add('active');
    textModeBtn.classList.remove('active');
});

textModeBtn.addEventListener('click', () => {
    currentMode = 'text';
    voiceMode.style.display = 'none';
    textMode.style.display = 'block';
    textModeBtn.classList.add('active');
    voiceModeBtn.classList.remove('active');
});

// Socket connection events
socket.on('connect', () => {
    console.log('Connected to server');
    connectionStatus.textContent = '✓ Connected to server';
    connectionStatus.className = 'connection-status connected';
});

socket.on('disconnect', () => {
    console.log('Disconnected from server');
    connectionStatus.textContent = '✗ Disconnected from server';
    connectionStatus.className = 'connection-status disconnected';
});

// Handle translation results
socket.on('translation-result', (result) => {
    console.log('Translation result:', result);
    displayResult(result);
    statusText.textContent = 'Translation complete!';
});

socket.on('text-translation-result', (result) => {
    console.log('Text translation result:', result);
    displayResult(result);
});

socket.on('translation-error', (error) => {
    console.error('Translation error:', error);
    displayError(error.error);
    statusText.textContent = 'Error occurred';
});

// Record button click handler
recordBtn.addEventListener('click', async () => {
    if (!isRecording) {
        await startRecording();
    } else {
        stopRecording();
    }
});

// Text translation button handler
translateTextBtn.addEventListener('click', () => {
    const text = textInput.value.trim();
    if (!text) {
        alert('Please enter text to translate');
        return;
    }

    const sourceLang = sourceLangSelect.value;
    const targetLang = targetLangSelect.value;

    socket.emit('translate-text', {
        text: text,
        sourceLang: sourceLang,
        targetLang: targetLang
    });

    statusText.textContent = 'Translating text...';
});

// Start recording function
async function startRecording() {
    try {
        const stream = await navigator.mediaDevices.getUserMedia({ 
            audio: {
                channelCount: 1,
                sampleRate: 16000
            } 
        });
        
        const audioContext = new (window.AudioContext || window.webkitAudioContext)({
            sampleRate: 16000
        });
        const source = audioContext.createMediaStreamSource(stream);
        const processor = audioContext.createScriptProcessor(4096, 1, 1);
        
        audioChunks = [];
        
        processor.onaudioprocess = (e) => {
            const inputData = e.inputBuffer.getChannelData(0);
            audioChunks.push(new Float32Array(inputData));
        };
        
        source.connect(processor);
        processor.connect(audioContext.destination);
        
        // Store references for cleanup
        window.audioStream = stream;
        window.audioContext = audioContext;
        window.audioProcessor = processor;
        window.audioSource = source;
        
        isRecording = true;
        
        recordBtn.textContent = '⏹️ Stop Recording';
        recordBtn.classList.add('recording');
        statusText.textContent = 'Recording... Speak now!';
        
    } catch (error) {
        console.error('Error accessing microphone:', error);
        displayError('Could not access microphone. Please grant permission.');
    }
}

// Stop recording function
function stopRecording() {
    if (isRecording) {
        isRecording = false;
        
        // Cleanup audio nodes
        if (window.audioProcessor) {
            window.audioProcessor.disconnect();
            window.audioSource.disconnect();
        }
        if (window.audioContext) {
            window.audioContext.close();
        }
        if (window.audioStream) {
            window.audioStream.getTracks().forEach(track => track.stop());
        }
        
        recordBtn.textContent = '🎤 Start Recording';
        recordBtn.classList.remove('recording');
        statusText.textContent = 'Processing audio...';
        
        // Convert and send audio
        processAudioChunks();
    }
}

// Process and convert audio chunks to WAV
function processAudioChunks() {
    if (audioChunks.length === 0) {
        displayError('No audio recorded');
        statusText.textContent = 'Click "Start Recording" to begin';
        return;
    }
    
    // Combine all audio chunks
    let totalLength = 0;
    audioChunks.forEach(chunk => {
        totalLength += chunk.length;
    });
    
    const combinedAudio = new Float32Array(totalLength);
    let offset = 0;
    audioChunks.forEach(chunk => {
        combinedAudio.set(chunk, offset);
        offset += chunk.length;
    });
    
    // Convert Float32Array to Int16Array (PCM 16-bit)
    const pcmData = new Int16Array(combinedAudio.length);
    for (let i = 0; i < combinedAudio.length; i++) {
        const s = Math.max(-1, Math.min(1, combinedAudio[i]));
        pcmData[i] = s < 0 ? s * 0x8000 : s * 0x7FFF;
    }
    
    // Create WAV file
    const wavBlob = createWavBlob(pcmData, 16000);
    sendAudioForTranslation(wavBlob);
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
    view.setUint32(16, 16, true); // fmt chunk size
    view.setUint16(20, 1, true); // PCM format
    view.setUint16(22, 1, true); // mono
    view.setUint32(24, sampleRate, true);
    view.setUint32(28, sampleRate * 2, true); // byte rate
    view.setUint16(32, 2, true); // block align
    view.setUint16(34, 16, true); // bits per sample
    writeString(view, 36, 'data');
    view.setUint32(40, samples.length * 2, true);
    
    // Write PCM samples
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

// Send audio for translation
async function sendAudioForTranslation(audioBlob) {
    const sourceLang = sourceLangSelect.value;
    const targetLang = targetLangSelect.value;

    // Convert blob to base64
    const reader = new FileReader();
    reader.readAsDataURL(audioBlob);
    
    reader.onloadend = () => {
        const base64Audio = reader.result.split(',')[1];
        
        socket.emit('audio-stream', {
            audioData: base64Audio,
            sourceLang: sourceLang,
            targetLang: targetLang
        });
        
        statusText.textContent = 'Translating...';
    };
}

// Display translation result
function displayResult(result) {
    if (result.success) {
        const resultHTML = `
            <div class="result-box">
                <h3>Original (${result.source_lang}):</h3>
                <p>${result.original_text}</p>
            </div>
            <div class="result-box">
                <h3>Translation (${result.target_lang}):</h3>
                <p>${result.translated_text}</p>
            </div>
        `;
        resultsDiv.innerHTML = resultHTML;
    } else {
        displayError(result.error);
    }
}

// Display error
function displayError(errorMessage) {
    const errorHTML = `
        <div class="error">
            <strong>Error:</strong> ${errorMessage}
        </div>
    `;
    resultsDiv.innerHTML = errorHTML;
}

// Clear results on language change
sourceLangSelect.addEventListener('change', () => {
    resultsDiv.innerHTML = '';
});

targetLangSelect.addEventListener('change', () => {
    resultsDiv.innerHTML = '';
});
