# 🎙️ Real-Time Voice Translator & Audio Call

A comprehensive real-time communication application featuring voice translation and live audio calling using Node.js with Socket.IO and Python.

## 🎉 NEW: Real-Time Translation During Calls!

This application now includes **real-time language translation** during audio calls! Speak in your language and others hear it translated to their preferred language.

**Quick Access**:
- **Main Translator**: `http://localhost:3000`
- **Audio Call with Translation**: `http://localhost:3000/call.html` 📞🌐

---

## Features

### Voice Translation
- **Real-time voice translation** - Speak in one language and get instant translation
- **Text translation mode** - Alternative mode for text-based translation
- **Multiple languages** - Support for 12+ languages including English, Spanish, French, German, Chinese, Japanese, and more
- **Beautiful UI** - Modern, responsive web interface
- **Speech recognition** - Powered by Google Speech Recognition API
- **Translation** - Using Google Translate API

### 📞 Real-Time Audio Call
- **WebRTC peer-to-peer** audio streaming
- **Room-based system** - Create or join rooms with custom IDs
- **Multi-language support** - Each user can select their language
- **Audio indicators** - Visual feedback showing who's speaking
- **Call controls** - Mute/unmute and end call
- **Live captions** - Optional real-time speech-to-text
- **Low latency** - Direct audio connection between users
- **Echo cancellation** - High-quality audio processing

### 📝 Real-Time Transcription
- **Live speech-to-text** during calls
- **3-second intervals** - Fast real-time processing
- **Speaker identification** - Shows who said what
- **Auto-scrolling captions** - Always see latest
- **Toggle on/off** - Control when transcribing
- **Multi-user** - Everyone's speech transcribed
- **Color-coded** - Visual distinction of caption types
- **Timestamps** - Track when things were said

### 🌐 Real-Time Translation (NEWEST!)
- **Bidirectional translation** - Each user speaks their language
- **Automatic translation** - Transcriptions translated to target language
- **Visual indicators** - Green for translations, blue for original
- **Original text reference** - See both translated and original
- **Language bridging** - Hindi speaker + English speaker = seamless conversation
- **Smart routing** - Each user gets personalized translations
- **12+ languages** - All Google Translate supported languages

## Technologies

- **Backend:** Node.js, Express, Socket.IO
- **Frontend:** HTML5, CSS3, JavaScript, WebRTC
- **Python Services:** SpeechRecognition, googletrans
- **Audio Processing:** Web Audio API, MediaStream API, RTCPeerConnection

## Prerequisites

Before you begin, ensure you have the following installed:

- **Node.js** (v14 or higher) - [Download](https://nodejs.org/)
- **Python** (v3.7 or higher) - [Download](https://www.python.org/)
- **pip** (Python package manager)

## Installation

### 1. Clone or download this project

```powershell
cd d:\voice-translete
```

### 2. Install Node.js dependencies

```powershell
npm install
```

### 3. Install Python dependencies

**Option 1 - Standard installation:**
```powershell
pip install -r requirements.txt
```

**Option 2 - If you get errors, try the automated installer:**
```powershell
python install_dependencies.py
```

**Option 3 - If still having issues, use minimal requirements:**
```powershell
pip install -r requirements-minimal.txt
```

**Common Installation Issues:**

- **googletrans errors:** The package may have dependency conflicts. Try:
  ```powershell
  pip install googletrans==3.1.0a0
  ```
  Or alternatively:
  ```powershell
  pip install googletrans==4.0.0-rc1
  ```

- **General dependency errors:** Upgrade pip first:
  ```powershell
  python -m pip install --upgrade pip
  ```

## Usage

### Starting the Server

1. Start the Node.js server:

```powershell
npm start
```

Or use nodemon for development (auto-restart on changes):

```powershell
npm run dev
```

2. Open your browser and navigate to:

**Main Translator**:
```
http://localhost:3000
```

**Audio Call** (NEW!):
```
http://localhost:3000/call.html
```

### Using the Application

#### Voice Translation Mode:

1. Select your **source language** (the language you'll speak)
2. Select your **target language** (the language you want to translate to)
3. Click **"Start Recording"** button
4. Speak clearly into your microphone
5. Click **"Stop Recording"** when done
6. Wait for the translation result

#### Text Translation Mode:

1. Click **"Text Mode"** button
2. Select source and target languages
3. Type or paste text into the text area
4. Click **"Translate Text"**
5. View the translation result

#### 📞 Real-Time Audio Call Mode (NEW!):

1. Navigate to `http://localhost:3000/call.html`
2. Enter your **name** (e.g., "Alice")
3. Enter or note the **Room ID** (auto-generated or custom)
4. Select **Your Language (What you speak)** (e.g., Hindi)
5. Select **Translate To (What you want to hear)** (e.g., English)
6. Click **"Join Room"**
7. **Share the Room ID** with others to join
8. When someone joins, you'll be connected!
9. Click **"Start Transcription"** (📝) to enable live captions with translation
10. Use **mute button** (🎤) to mute/unmute
11. Use **end call button** (📞) to leave

**Translation Example**:
- User A: Speaks Hindi, Translate To: English
- User B: Speaks English, Translate To: Hindi
- Result: Real-time bidirectional translation! 🌐

**Tips for Audio Calls**:
- Use headphones to prevent echo
- Ensure stable internet connection
- Grant microphone permissions when prompted
- Test with two browser tabs/windows first
- Enable transcription to see real-time translations

## Supported Languages

- English (en)
- Spanish (es)
- French (fr)
- German (de)
- Italian (it)
- Portuguese (pt)
- Russian (ru)
- Chinese Simplified (zh-CN)
- Japanese (ja)
- Korean (ko)
- Arabic (ar)
- Hindi (hi)

## Project Structure

```
voice-translete/
├── server.js              # Node.js Express + Socket.IO server with WebRTC signaling
├── translator.py          # Python speech recognition & translation
├── text_translator.py     # Python text translation service
├── package.json           # Node.js dependencies
├── requirements.txt       # Python dependencies
├── .gitignore            # Git ignore file
├── README.md             # This file
├── CALL_FEATURE.md       # 📞 Audio call feature documentation
├── CALL_QUICKSTART.md    # 📞 Quick start guide for calls
├── SUCCESS.md            # 📞 Success summary
└── public/
    ├── index.html        # Frontend HTML (main translator)
    ├── app.js            # Frontend JavaScript (main translator)
    ├── call.html         # 📞 Audio call interface (NEW!)
    └── call.js           # 📞 WebRTC call logic (NEW!)
```

## How It Works

1. **Client Side:**
   - User speaks into microphone
   - Audio is captured using MediaRecorder API
   - Audio data is sent to server via Socket.IO

2. **Server Side (Node.js):**
   - Receives audio data from client
   - Spawns Python process with language parameters
   - Sends audio data to Python script
   - Receives translation result
   - Sends result back to client

3. **Python Side:**
   - Receives audio data
   - Converts speech to text using Google Speech Recognition
   - Translates text using Google Translate
   - Returns JSON result to Node.js

## Troubleshooting

### Microphone not working
- Ensure you've granted microphone permissions in your browser
- Check if your microphone is properly connected
- Try using Chrome or Edge (best support for MediaRecorder API)

### Python errors
- Make sure all Python dependencies are installed: `pip install -r requirements.txt`
- Verify Python is in your system PATH
- For Windows, you may need to install Visual C++ Build Tools for some packages

### Connection issues
- Check if port 3000 is available
- Ensure no firewall is blocking the connection
- Try accessing via `http://localhost:3000` instead of `127.0.0.1`

### Translation errors
- Requires internet connection for Google APIs
- May have rate limits on free tier
- Check if the source language matches the spoken language

## Limitations

- Requires stable internet connection for speech recognition and translation
- Uses free Google APIs which may have rate limits
- Audio quality affects recognition accuracy
- Some languages may have better recognition than others

## Future Enhancements

- Add support for more translation services (Microsoft, AWS, etc.)
- Implement offline translation capabilities
- Add voice output (text-to-speech) for translations
- Save translation history
- Support for file upload (audio files)
- Real-time streaming translation
- Translation confidence scores
- Custom vocabulary/glossary support

## 📚 Additional Documentation

- **[Real-Time Translation Feature Guide](TRANSLATION_FEATURE.md)** - Detailed guide on using real-time translation during calls
- **[Audio Call Feature Documentation](CALL_FEATURE.md)** - Complete documentation for the audio call feature
- **[Transcription Feature Guide](TRANSCRIPTION.md)** - How to use live transcription

## License

MIT License - feel free to use this project for learning and development.

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## Support

If you encounter any issues or have questions, please create an issue in the repository.

---

**Happy Translating! 🌍**
