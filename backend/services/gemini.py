import os
import json
from pathlib import Path
import google.generativeai as genai
from dotenv import load_dotenv
from typing import Optional

# Load environment variables from backend/.env when running locally
load_dotenv(dotenv_path=Path(__file__).resolve().parents[1] / '.env')

def get_gemini_client():
    api_key = os.getenv("GEMINI_API_KEY")
    if not api_key:
        raise ValueError("GEMINI_API_KEY environment variable not set")
    print("Using Gemini API Key:", api_key[:4] + "..." + api_key[-4:])  # Print first and last 4 characters for debugging
    genai.configure(api_key=api_key)
    # Use a supported Gemini model for generateContent
    return genai.GenerativeModel("models/gemini-2.5-flash")

def call_gemini(prompt: str, system_context: str = "") -> str:
    model = get_gemini_client()
    full_prompt = f"{system_context}\n\n{prompt}" if system_context else prompt
    response = model.generate_content(full_prompt)
    return response.text

def call_gemini_json(prompt: str, system_context: str = "") -> dict:
    model = get_gemini_client()
    full_prompt = f"{system_context}\n\nRespond ONLY with valid JSON. No markdown, no backticks, no explanation.\n\n{prompt}"
    response = model.generate_content(full_prompt)
    text = response.text.strip()
    # Strip markdown code fences if present
    if text.startswith("```"):
        text = text.split("```")[1]
        if text.startswith("json"):
            text = text[4:]
    text = text.strip()
    return json.loads(text)
