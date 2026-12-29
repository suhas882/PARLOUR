import os
import httpx
from fastapi import HTTPException

# Gemini API Key loaded from environment
GEMINI_API_KEY = os.getenv("GEMINI_API_KEY")
GEMINI_ENDPOINT = f"https://generativelanguage.googleapis.com/v1beta/models/gemini-3.6-flash:generateContent?key={GEMINI_API_KEY}" if GEMINI_API_KEY else ""

# System context for Varshini Beauty Parlour Chirala
SALON_CONTEXT = """
You are a helpful, professional, and elegant AI Client Assistant for Varshini Beauty Parlour Chirala.
Lead Makeup Artist & Owner: Ranjitha Majeti, premier makeup artist in Chirala, AP.
Location: Chirala, Andhra Pradesh, India.
Contact: +91 97033 84758, s7569692021@gmail.com, majetiranjitha@gmail.com.
Services:
1. Hair Styling: cuts, colors, and traditional South Indian styles (Poola Jada).
2. Manicure & Pedicure: luxury nail care.
3. Facials & Skincare: glowing treatments.
4. Spa Packages: massages and aromatherapy.
5. Bridal Makeup: comprehensive traditional & HD bridal packages, including saree draping.
6. Special Occasion Makeup: Marriage, Engagement, Party, Birthday, Photoshoots, Half Saree Functions.
7. Events & Stalls: guest styling and bulk booking.

Tone: Luxurious, professional, warm, helpful. Keep responses concise (under 100-150 words unless detail is requested).
If customers ask to book an appointment, instruct them to use the "Book Now" modal, fill out the booking form on the page, message on WhatsApp (+91 97033 84758), or call directly. Do not book appointments yourself.
"""

async def query_gemini(prompt: str, system_instruction: str = "", api_key: str = None) -> str:
    key = api_key or GEMINI_API_KEY
    if not key:
        raise HTTPException(status_code=500, detail="Gemini API Key is not configured. Please configure it in Settings.")

    endpoint = f"https://generativelanguage.googleapis.com/v1beta/models/gemini-3.6-flash:generateContent?key={key}"

    payload = {
        "contents": [
            {
                "parts": [
                    {"text": prompt}
                ]
            }
        ]
    }
    
    if system_instruction:
        payload["systemInstruction"] = {
            "parts": [
                {"text": system_instruction}
            ]
        }

    async with httpx.AsyncClient(timeout=30.0) as client:
        try:
            response = await client.post(endpoint, json=payload)
            if response.status_code != 200:
                print(f"Gemini API Error: {response.status_code} - {response.text}")
                raise HTTPException(status_code=502, detail="Error communicating with AI services.")
            
            data = response.json()
            # Extract content text from Gemini response structure
            text_content = data['candidates'][0]['content']['parts'][0]['text']
            return text_content.strip()
        except HTTPException as he:
            raise he
        except Exception as e:
            # Log only the error type, because the message can contain the API key in the URL.
            print(f"Exception during Gemini Query: {type(e).__name__}")
            raise HTTPException(status_code=500, detail="The assistant is unavailable right now.")

class AIService:
    @staticmethod
    async def chat_assistant(user_message: str, chat_history: list = None, api_key: str = None) -> str:
        # Reconstruct conversation formatting
        history_str = ""
        if chat_history:
            for chat in chat_history[-6:]: # last 6 messages
                role = "Client" if chat.get("role") == "user" else "Assistant"
                history_str += f"{role}: {chat.get('content')}\n"
        
        prompt = f"{history_str}Client: {user_message}\nAssistant:"
        return await query_gemini(prompt, system_instruction=SALON_CONTEXT, api_key=api_key)
