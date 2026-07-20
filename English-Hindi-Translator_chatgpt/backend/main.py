from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from translator import translate_to_hindi
from tts import text_to_speech
from fastapi.responses import FileResponse
from pydantic import BaseModel

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)

class TextRequest(BaseModel):
    text:str

@app.get("/")
def home():
    return {"message":"English to Hindi Translator API"}

@app.post("/translate")
def translate(req: TextRequest):
    try:
        translation = translate_to_hindi(req.text)
        return {"translation": translation}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/speak")
def speak(req: TextRequest):
    try:
        path = text_to_speech(req.text)
        return FileResponse(path, media_type="audio/mpeg", filename="speech.mp3")
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
