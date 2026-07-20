import tempfile
import os
import uuid
from gtts import gTTS

def text_to_speech(text: str) -> str:
    # Save to the system temp directory to prevent hot-reloading tools from refreshing the webpage
    temp_dir = tempfile.gettempdir()
    out = os.path.join(temp_dir, f"translator_speech_{uuid.uuid4().hex}.mp3")
    gTTS(text=text, lang="hi").save(out)
    return out
