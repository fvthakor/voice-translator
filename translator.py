import sys
import json
import io
import base64
import speech_recognition as sr
from googletrans import Translator
import tempfile
import os

def translate_audio(source_lang, target_lang):
    """
    Translate audio from stdin using speech recognition and translation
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
            audio = recognizer.record(source)
        
        # Recognize speech
        try:
            recognized_text = recognizer.recognize_google(audio, language=source_lang)
            
            # Translate text
            translator = Translator()
            translation = translator.translate(recognized_text, src=source_lang, dest=target_lang)
            
            result = {
                'success': True,
                'original_text': recognized_text,
                'translated_text': translation.text,
                'source_lang': source_lang,
                'target_lang': target_lang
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
                'error': f'Translation error: {str(e)}'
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
    source_lang = sys.argv[1] if len(sys.argv) > 1 else 'en'
    target_lang = sys.argv[2] if len(sys.argv) > 2 else 'es'
    
    translate_audio(source_lang, target_lang)
