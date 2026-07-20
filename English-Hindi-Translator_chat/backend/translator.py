from deep_translator import GoogleTranslator

def translate_to_hindi(text: str) -> str:
    try:
        translated = GoogleTranslator(source='en', target='hi').translate(text)
        return translated
    except Exception as e:
        raise RuntimeError(f"Translation Error: {e}")
