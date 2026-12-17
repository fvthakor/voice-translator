# Translation Feature Testing Guide

## Quick Test Scenario

To test the real-time translation feature:

### Setup
1. Start the server: `npm start`
2. Open two browser windows/tabs

### Test Case 1: Hindi to English Translation

**Window 1 (Hindi Speaker)**:
- Name: "Rajesh"
- Room ID: "TEST123"
- Your Language: Hindi (hi)
- Translate To: English (en)
- Join Room → Start Transcription

**Window 2 (English Speaker)**:
- Name: "John"
- Room ID: "TEST123" (same as above)
- Your Language: English (en)
- Translate To: Hindi (hi)
- Join Room → Start Transcription

### Expected Behavior

1. **Both users join successfully**
   - System message: "Rajesh joined the room"
   - System message: "John joined the room"

2. **When Rajesh speaks Hindi** (नमस्ते, आप कैसे हैं?):
   - Rajesh sees: Blue caption "You: नमस्ते, आप कैसे हैं?" (original)
   - John sees: 🌐 Green caption "Rajesh: Hello, how are you?" (translated)
   - John also sees gray italic: "(Original: नमस्ते, आप कैसे हैं?)"

3. **When John speaks English** ("I am fine, thank you"):
   - John sees: Blue caption "You: I am fine, thank you" (original)
   - Rajesh sees: 🌐 Green caption "John: मैं ठीक हूं, धन्यवाद" (translated)
   - Rajesh also sees gray italic: "(Original: I am fine, thank you)"

### Caption Colors

- 🟢 **Green with 🌐**: Translated text (what you wanted to hear)
- 🔵 **Blue**: Original transcription (no translation needed)
- 🟡 **Orange**: System messages (join/leave)
- ⚪ **Gray italic**: Original text reference

### Server Logs to Watch

```
User q-xWo... joined room TEST123
Room TEST123 now has 1 users
User RBR... joined room TEST123  
Room TEST123 now has 2 users
Transcribing audio for Rajesh in hi
Translating "नमस्ते" from hi to en
Transcribing audio for John in en
Translating "Hello" from en to hi
```

### Troubleshooting Test

**If translations don't appear:**
1. Check browser console for errors
2. Verify Python virtual environment is active
3. Check server logs for translation errors
4. Ensure both users have different source/target languages

**If you see original text instead of translation:**
- This is expected when source language = target language
- Change target language to see translations

**Performance check:**
- Transcriptions should appear within 3-5 seconds
- Translations add ~200-500ms additional latency
- Audio should remain smooth and uninterrupted

### Advanced Test Cases

**Test Case 2: Group Call (3+ users)**
- User A: Spanish → English
- User B: English → French  
- User C: French → Spanish
- Each user gets personalized translations!

**Test Case 3: Same Language Check**
- Both users: English → English
- Should see blue captions (no translation)
- Verify no unnecessary translation calls

**Test Case 4: Language Switch**
- Start with Hindi → English
- Refresh and join with English → Hindi
- Verify translation direction changes

## Success Criteria

✅ Server starts without errors
✅ Both users can join the same room
✅ Audio connection established (no echo)
✅ Transcription button works
✅ Captions appear within 5 seconds
✅ Translations are accurate
✅ Color coding is correct
✅ Original text is preserved
✅ No console errors

## Known Limitations

- Translation quality depends on Google Translate API
- 3-second batching may split sentences
- Background noise affects transcription accuracy
- Internet connection required
- Rate limits on free Google API tier

## Performance Benchmarks

| Metric | Target | Acceptable |
|--------|--------|------------|
| Transcription latency | < 3s | < 5s |
| Translation latency | < 500ms | < 1s |
| Total caption delay | < 4s | < 6s |
| Audio latency | < 100ms | < 200ms |

## Debugging Tips

**Enable verbose logging:**
- Server: Already logs translation attempts
- Client: Open browser DevTools → Console

**Check Python processes:**
```powershell
Get-Process python
```

**Monitor network:**
- DevTools → Network tab
- Look for Socket.IO events: `transcribe-audio`, `transcription-result`

**Test Python translation directly:**
```powershell
.venv\Scripts\python.exe text_translator.py "Hello" en hi
```

Expected output:
```json
{"success": true, "original_text": "Hello", "translated_text": "नमस्ते", "source_lang": "en", "target_lang": "hi"}
```
