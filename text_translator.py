import sys
import json
from googletrans import Translator

def translate_text(text, source_lang, target_lang):
    """
    Translate text using Google Translate API
    """
    try:
        translator = Translator()
        translation = translator.translate(text, src=source_lang, dest=target_lang)
        
        result = {
            'success': True,
            'original_text': text,
            'translated_text': translation.text,
            'source_lang': source_lang,
            'target_lang': target_lang
        }
        
    except Exception as e:
        result = {
            'success': False,
            'error': str(e)
        }
    
    print(json.dumps(result))

if __name__ == '__main__':
    if len(sys.argv) < 2:
        result = {
            'success': False,
            'error': 'No text provided'
        }
        print(json.dumps(result))
        sys.exit(1)
    
    text = sys.argv[1]
    source_lang = sys.argv[2] if len(sys.argv) > 2 else 'auto'
    target_lang = sys.argv[3] if len(sys.argv) > 3 else 'es'
    
    translate_text(text, source_lang, target_lang)
