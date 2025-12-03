# Test script to verify Python dependencies and setup
# Run: python test_setup.py

import sys
print("Python version:", sys.version)
print("\nTesting dependencies...\n")

# Test 1: SpeechRecognition
try:
    import speech_recognition as sr
    print("✓ SpeechRecognition installed successfully")
    print(f"  Version: {sr.__version__}")
except ImportError as e:
    print("✗ SpeechRecognition NOT installed")
    print(f"  Error: {e}")
    print("  Fix: pip install SpeechRecognition")

# Test 2: googletrans
try:
    from googletrans import Translator
    translator = Translator()
    print("✓ googletrans installed successfully")
    # Try a simple translation
    result = translator.translate("Hello", dest="es")
    print(f"  Test translation: 'Hello' -> '{result.text}'")
except ImportError as e:
    print("✗ googletrans NOT installed")
    print(f"  Error: {e}")
    print("  Fix: pip install googletrans==3.1.0a0")
except Exception as e:
    print("⚠ googletrans installed but encountered an error")
    print(f"  Error: {e}")
    print("  This might be a network issue or version conflict")

# Test 3: Other modules
try:
    import json
    import tempfile
    import os
    import base64
    print("✓ Standard library modules available (json, tempfile, os, base64)")
except ImportError as e:
    print("✗ Standard library issue")
    print(f"  Error: {e}")

# Test 4: Check if audio file can be created
try:
    import tempfile
    with tempfile.NamedTemporaryFile(delete=False, suffix='.wav', mode='wb') as f:
        f.write(b'test')
        temp_path = f.name
    import os
    os.unlink(temp_path)
    print("✓ Can create temporary audio files")
except Exception as e:
    print("✗ Cannot create temporary files")
    print(f"  Error: {e}")

print("\n" + "="*50)
print("SUMMARY:")
print("="*50)
print("If all tests passed (✓), you're ready to run the application!")
print("If any tests failed (✗), install the missing packages.")
print("\nQuick fix command:")
print("pip install SpeechRecognition googletrans==3.1.0a0")
