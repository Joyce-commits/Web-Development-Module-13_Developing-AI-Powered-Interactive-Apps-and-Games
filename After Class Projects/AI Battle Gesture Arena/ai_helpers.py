from __future__ import annotations

from typing import Optional, Tuple

import requests
from PIL import Image
from huggingface_hub import InferenceClient

import config

MOVE_MAP = {
    "Palm": {
        "move": "Aegis Slam",
        "element": "Barrier",
        "tone": "defensive, powerful, heroic",
        "impact": "creates a shockwave shield that pushes enemies back",
    },
    "Peace": {
        "move": "Twin Nova Dash",
        "element": "Light",
        "tone": "agile, stylish, upbeat",
        "impact": "splits into two radiant streaks and cuts across the arena",
    },
    "Pointer": {
        "move": "Volt Spear",
        "element": "Lightning",
        "tone": "sharp, precise, aggressive",
        "impact": "fires a focused electric strike straight at the target",
    },
    "Thumbs Up": {
        "move": "Blaze Surge",
        "element": "Fire",
        "tone": "confident, explosive, triumphant",
        "impact": "unleashes a flaming power-up burst before charging forward",
    },
    "No Gesture": {
        "move": "Idle Pulse",
        "element": "Mystic",
        "tone": "calm, waiting, neutral",
        "impact": "holds energy in a low, glowing standby state",
    },
}

ACTION_IMAGE_PROMPTS = {
    "Aegis Slam": (
        "battle warrior casting a giant shield shockwave from an open palm, glowing barrier fragments, "
        "arena combat, dynamic action pose, cinematic fantasy game art, blue and gold energy, motion blur"
    ),
    "Twin Nova Dash": (
        "fast hero dashing through a battle arena leaving two bright light trails, twin energy arcs, "
        "anime-inspired action scene, cinematic combat art, colorful sparks, intense motion"
    ),
    "Volt Spear": (
        "fighter launching a concentrated lightning spear from a pointed hand gesture, electric storm energy, "
        "epic arena battle, blue lightning bolts, dramatic fantasy action illustration"
    ),
    "Blaze Surge": (
        "champion powering up with roaring fire aura and charging into combat, lava sparks, flaming battlefield, "
        "high-energy fantasy action art, dramatic light, explosive movement"
    ),
    "Idle Pulse": (
        "mystic fighter in a battle arena surrounded by soft glowing energy, waiting stance, calm magical aura, "
        "fantasy game concept art, atmospheric light"
    ),
}


def get_move_profile(label: str) -> dict[str, str]:
    return MOVE_MAP.get(
        label,
        {
            "move": "Arc Pulse",
            "element": "Mystic",
            "tone": "mysterious, dramatic",
            "impact": "releases an unpredictable blast of arena energy",
        },
    )


def generate_battle_text(label: str, move_name: str, source: str) -> str:
    if not config.GROQ_API_KEY:
        return (
            "GROQ_API_KEY is missing. Add your Groq key in the .env file to generate the AI battle move description."
        )

    profile = get_move_profile(label)
    payload = {
        "model": config.GROQ_TEXT_MODEL,
        "messages": [
            {
                "role": "system",
                "content": (
                    "You write punchy battle arena move cards for students. "
                    "Return exactly 3 short sections with these labels: Move Summary, Battle Effect, Arena Commentary. "
                    "Keep it vivid, safe, fun, and under 95 words total."
                ),
            },
            {
                "role": "user",
                "content": (
                    f"Gesture label: {label}\n"
                    f"Move name: {move_name}\n"
                    f"Element: {profile['element']}\n"
                    f"Tone: {profile['tone']}\n"
                    f"Core effect: {profile['impact']}\n"
                    f"Input source: {source}\n"
                    "Make it sound like an exciting arena special move from a game."
                ),
            },
        ],
        "temperature": 0.9,
    }

    try:
        response = requests.post(
            "https://api.groq.com/openai/v1/chat/completions",
            headers={
                "Authorization": f"Bearer {config.GROQ_API_KEY}",
                "Content-Type": "application/json",
            },
            json=payload,
            timeout=config.REQUEST_TIMEOUT,
        )
        response.raise_for_status()
        return response.json()["choices"][0]["message"]["content"].strip()
    except Exception as exc:
        return f"Battle move text generation failed: {exc}"


def build_image_prompt(move_name: str, gesture_label: str, source: str) -> str:
    base = ACTION_IMAGE_PROMPTS.get(
        move_name,
        (
            f"arena battle action scene for {move_name}, based on a {gesture_label} hand gesture, "
            "cinematic fantasy game illustration, dramatic movement, glowing power effects"
        ),
    )
    source_line = (
        "inspired by a live webcam-captured battle gesture"
        if source == "webcam"
        else "inspired by an uploaded battle gesture image"
    )
    return (
        f"{base}. Scene is {source_line}. Keep the hand-sign influence visible. "
        "Highly dynamic, polished, colorful, game-like, student-friendly, action packed."
    )


def generate_battle_image(prompt: str) -> Tuple[Optional[Image.Image], Optional[str]]:
    if not config.HF_API_KEY:
        return None, "HF_API_KEY is missing. Add your Hugging Face key in the .env file."

    try:
        client = InferenceClient(provider=config.HF_PROVIDER, api_key=config.HF_API_KEY)
        image = client.text_to_image(prompt=prompt, model=config.HF_IMAGE_MODEL)
        return image.convert("RGB"), None
    except Exception as exc:
        return None, f"Battle image generation failed: {exc}"