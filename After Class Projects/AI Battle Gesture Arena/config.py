from __future__ import annotations

from pathlib import Path
import os
from dotenv import load_dotenv

load_dotenv()

APP_TITLE = "AI Battle Gesture Arena"
APP_ICON = "⚔️"
APP_SUBTITLE = (
    "Recognise a battle gesture, then let AI generate a special move description "
    "and a matching action scene image."
)
CAMERA_HELP = "Show one clear hand gesture in good lighting for the best battle move prediction."

BASE_DIR = Path(__file__).resolve().parent
MODEL_PATH = BASE_DIR / "models" / "keras_model.h5"
LABELS_PATH = BASE_DIR / "models" / "labels.txt"

GROQ_API_KEY = os.getenv("GROQ_API_KEY", "")
HF_API_KEY = os.getenv("HF_API_KEY", "")
HF_PROVIDER = os.getenv("HF_PROVIDER", "auto")
GROQ_TEXT_MODEL = os.getenv("GROQ_TEXT_MODEL", "llama-3.3-70b-versatile")
HF_IMAGE_MODEL = os.getenv("HF_IMAGE_MODEL", "black-forest-labs/FLUX.1-schnell")

REQUEST_TIMEOUT = int(os.getenv("REQUEST_TIMEOUT", "60"))
IMAGE_SIZE = (1024, 1024)