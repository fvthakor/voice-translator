import sys
import json
import base64
import speech_recognition as sr
import tempfile
import os

def transcribe_audio(language):
    """
    Transcribe audio from stdin using speech recognition
    Returns only the transcribed text (no translation)
    """
    try:
        # Read audio data from stdin (base64 encoded)
        input_data = sys.stdin.read().strip()
        
        if not input_data:
            result = {
                'success': False,
                'error': 'No audio data received'
            }
            print(json.dumps(result), flush=True)
            return
        
        # Decode base64 audio data
        try:
            audio_data = base64.b64decode(input_data)
        except Exception as e:
            result = {
                'success': False,
                'error': f'Failed to decode audio data: {str(e)}'
            }
            print(json.dumps(result), flush=True)
            return
        
        # Save audio to temporary file
        with tempfile.NamedTemporaryFile(delete=False, suffix='.wav', mode='wb') as temp_audio:
            temp_audio.write(audio_data)
            temp_audio_path = temp_audio.name
        
        # Initialize recognizer
        recognizer = sr.Recognizer()
        
        # Load audio file
        with sr.AudioFile(temp_audio_path) as source:
            # Adjust for ambient noise
            recognizer.adjust_for_ambient_noise(source, duration=0.5)
            audio = recognizer.record(source)
        
        # Recognize speech
        try:
            recognized_text = recognizer.recognize_google(audio, language=language)
            
            result = {
                'success': True,
                'text': recognized_text,
                'language': language
            }
            
        except sr.UnknownValueError:
            result = {
                'success': False,
                'error': 'Could not understand audio'
            }
        except sr.RequestError as e:
            result = {
                'success': False,
                'error': f'Could not request results; {e}'
            }
        except Exception as e:
            result = {
                'success': False,
                'error': f'Recognition error: {str(e)}'
            }
        
        # Clean up temporary file
        try:
            os.unlink(temp_audio_path)
        except:
            pass
        
        # Output result as JSON with flush to ensure it's sent immediately
        print(json.dumps(result), flush=True)
        
    except Exception as e:
        result = {
            'success': False,
            'error': str(e)
        }
        print(json.dumps(result), flush=True)

if __name__ == '__main__':
    language = sys.argv[1] if len(sys.argv) > 1 else 'en'
    transcribe_audio(language)
