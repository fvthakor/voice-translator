# 📞 Real-Time Audio Call Feature

## Overview

This application now includes a **real-time audio call** feature that allows two or more users to have live voice conversations with optional real-time translation captions.

## Features

### ✅ Real-Time Audio Calling
- **WebRTC-based** peer-to-peer audio streaming
- **Low latency** direct audio connection
- **Echo cancellation** and noise suppression
- **Auto gain control** for optimal audio quality

### ✅ Multi-Language Support
- Each user can select their preferred language
- Support for 12+ languages
- Language information displayed for each participant

### ✅ Room-Based System
- **Create or join rooms** with custom Room IDs
- **Share Room ID** with others to join the same call
- **Multiple participants** can join the same room
- **Automatic room cleanup** when empty

### ✅ Call Controls
- **Mute/Unmute** microphone
- **End call** button
- **Audio indicators** show who's speaking
- **Connection status** display

### ✅ Live Captions (Optional)
- Real-time speech recognition
- Live translation captions
- Scrollable caption history
- System notifications (user joined/left)

## How to Use

### 1. Start the Server

```powershell
npm start
```

Server will run on `http://localhost:3000`

### 2. Access the Call Interface

Open your browser and navigate to:
```
http://localhost:3000/call.html
```

Or click the "📞 Start Real-Time Audio Call" button from the main page.

### 3. Join a Room

1. **Enter your name** (e.g., "John")
2. **Enter a Room ID** (or use the auto-generated one)
3. **Select your language** (e.g., English)
4. **Click "Join Room"**
5. **Allow microphone access** when prompted

### 4. Share Room ID

- Share the Room ID with others you want to call
- They should enter the **same Room ID** to join your call
- Users can be on different devices/computers

### 5. During the Call

- **Mute/Unmute**: Click the microphone button (🎤/🔇)
- **End Call**: Click the red phone button (📞)
- **Audio Indicators**: Pulse when someone is speaking
- **Live Captions**: View speech-to-text in real-time (if enabled)

## Technical Architecture

### WebRTC Flow

```
User A                          Server (Signaling)                    User B
  |                                    |                                  |
  |------ join-room ------------------>|                                  |
  |                                    |<------ join-room ----------------|
  |                                    |                                  |
  |<----- user-joined -----------------|------- user-joined ------------->|
  |                                    |                                  |
  |------ offer ---------------------->|------- offer ------------------->|
  |                                    |                                  |
  |<----- answer -----------------------<------ answer -------------------|
  |                                    |                                  |
  |------ ice-candidate -------------->|------- ice-candidate ----------->|
  |<----- ice-candidate ----------------<------ ice-candidate ------------|
  |                                    |                                  |
  |<=============== Direct WebRTC Audio Connection =====================>|
```

### Components

1. **Server (server.js)**
   - Socket.IO signaling server
   - Room management
   - User tracking
   - WebRTC negotiation relay

2. **Client (call.js)**
   - WebRTC peer connections
   - Media stream handling
   - Audio visualization
   - UI updates

3. **HTML Interface (call.html)**
   - Lobby for joining rooms
   - Call interface with controls
   - Live captions display
   - User cards with audio indicators

## Features in Detail

### Room Management

- **Dynamic Room Creation**: Rooms are created automatically when first user joins
- **Room IDs**: Can be custom or auto-generated
- **Multi-User**: Multiple users can join the same room
- **Auto Cleanup**: Rooms are deleted when empty

### Audio Quality

The application uses optimal audio settings:
- **Echo Cancellation**: Prevents feedback
- **Noise Suppression**: Reduces background noise
- **Auto Gain Control**: Normalizes volume levels
- **16kHz Sampling**: Good quality for voice

### Connection States

- **Connecting...**: Initial state when joining
- **Connected**: Audio stream established
- **Disconnected**: Connection lost (attempting reconnect)

### Audio Indicators

- 🎤 = Microphone active
- 🔇 = Muted
- 🔊 = Receiving audio
- Pulsing animation = Currently speaking

## Troubleshooting

### No Audio Heard

1. **Check microphone permissions** - Browser must have access
2. **Check mute status** - Ensure not muted on either end
3. **Check system volume** - Verify speakers/headphones work
4. **Try different browser** - Chrome/Edge recommended

### Cannot Connect

1. **Same Room ID** - Both users must use identical Room ID
2. **Firewall** - Check firewall isn't blocking WebRTC
3. **Network** - Some corporate networks block P2P connections
4. **Refresh page** - Try reloading and rejoining

### Poor Audio Quality

1. **Check internet connection** - Stable connection required
2. **Close other tabs** - Free up bandwidth
3. **Use headphones** - Prevents echo and feedback
4. **Move closer to router** - Better WiFi signal

### Connection Keeps Dropping

1. **Stable internet** - Check your connection stability
2. **NAT/Firewall** - May need TURN server for restrictive networks
3. **Browser compatibility** - Update to latest version

## Browser Compatibility

### Recommended Browsers
- ✅ Google Chrome (latest)
- ✅ Microsoft Edge (latest)
- ✅ Firefox (latest)
- ✅ Safari (latest)

### Required Features
- WebRTC support
- getUserMedia API
- Socket.IO support
- ES6 JavaScript

## Advanced Configuration

### Adding TURN Server (For Restrictive Networks)

Edit `call.js` and add TURN servers to the configuration:

```javascript
const configuration = {
    iceServers: [
        { urls: 'stun:stun.l.google.com:19302' },
        { 
            urls: 'turn:your-turn-server.com:3478',
            username: 'username',
            credential: 'password'
        }
    ]
};
```

### Enabling Live Translation Captions

The live caption feature requires:
1. Python translation service running
2. Sufficient audio chunks for recognition
3. Stable internet for Google APIs

Note: Live translation is resource-intensive and may add latency.

## Security Considerations

### Current Implementation
- ⚠️ **No authentication** - Anyone with Room ID can join
- ⚠️ **No encryption** at signaling layer
- ✅ **WebRTC encryption** - Audio stream is encrypted (DTLS-SRTP)

### Recommendations for Production
1. Add user authentication
2. Implement room passwords
3. Use HTTPS/WSS
4. Add rate limiting
5. Implement room timeouts
6. Add user blocking/kicking

## Performance

### Recommended Specs
- **CPU**: Dual-core 2GHz+
- **RAM**: 4GB+
- **Network**: 1 Mbps+ upload/download
- **Browser**: Latest version

### Bandwidth Usage
- **Audio only**: ~64-128 Kbps per connection
- **Signaling**: Minimal (<1 Kbps)

## Future Enhancements

- [ ] Group calls (3+ users)
- [ ] Video support
- [ ] Screen sharing
- [ ] Chat messages
- [ ] Recording feature
- [ ] Better mobile support
- [ ] Call quality indicators
- [ ] Reconnection handling
- [ ] User authentication
- [ ] Room passwords

## License

MIT License - Free to use and modify

## Support

For issues or questions:
1. Check this documentation
2. Review browser console for errors
3. Check server logs
4. Try restarting server and clients

---

**Happy Calling! 📞🌍**
