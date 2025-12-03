# 🎙️ Real-Time Voice Translator

A real-time voice translation application using Node.js with Socket.IO for WebSocket communication and Python for speech recognition and translation.

## Features

- **Real-time voice translation** - Speak in one language and get instant translation
- **Text translation mode** - Alternative mode for text-based translation
- **Multiple languages** - Support for 12+ languages including English, Spanish, French, German, Chinese, Japanese, and more
- **Beautiful UI** - Modern, responsive web interface
- **Socket.IO integration** - Real-time bidirectional communication
- **Speech recognition** - Powered by Google Speech Recognition API
- **Translation** - Using Google Translate API

## Technologies

- **Backend:** Node.js, Express, Socket.IO
- **Frontend:** HTML5, CSS3, JavaScript
- **Python Services:** SpeechRecognition, googletrans
- **Audio Processing:** Web Audio API, MediaRecorder API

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

```
http://localhost:3000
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
├── server.js              # Node.js Express + Socket.IO server
├── translator.py          # Python speech recognition & translation
├── text_translator.py     # Python text translation service
├── package.json           # Node.js dependencies
├── requirements.txt       # Python dependencies
├── .gitignore            # Git ignore file
├── README.md             # This file
└── public/
    ├── index.html        # Frontend HTML
    └── app.js            # Frontend JavaScript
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

## License

MIT License - feel free to use this project for learning and development.

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## Support

If you encounter any issues or have questions, please create an issue in the repository.

---

**Happy Translating! 🌍**
