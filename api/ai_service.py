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
            print(f"Exception during Gemini Query: {e}")
            raise HTTPException(status_code=500, detail=f"AI Service processing error: {str(e)}")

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

    @staticmethod
    async def generate_caption(topic: str, tone: str = "luxury", api_key: str = None) -> str:
        prompt = f"Create 3 premium, highly engaging social media captions (Instagram/Facebook) for the topic: '{topic}'. Use relevant emojis, elegant styling, and trendy beauty/salon hashtags. Tone: {tone}."
        return await query_gemini(prompt, api_key=api_key)

    @staticmethod
    async def generate_seo_suggestions(content: str, api_key: str = None) -> str:
        prompt = f"""Analyze the following page content or topic:
---
{content}
---
Provide SEO recommendations:
1. Suggested Page Title (optimized under 60 characters)
2. Compelling Meta Description (optimized under 160 characters)
3. 10 highly-targeted keywords for local beauty salon search
4. Image ALT Text recommendations for related images
5. Smart internal linking suggestions to other services (Hair, Skincare, Spa, Bridal)
Return your suggestions structured clearly with bullet points."""
        return await query_gemini(prompt, api_key=api_key)

    @staticmethod
    async def generate_blog(topic: str, keywords: str = "", api_key: str = None) -> str:
        kw_prompt = f" incorporating these keywords: {keywords}" if keywords else ""
        prompt = f"""Write a professional, SEO-optimized blog post for a high-end beauty salon website.
Topic: '{topic}'{kw_prompt}.
The article should be around 500-600 words, including:
- An attractive, click-worthy header
- An engaging introduction
- 3 to 4 informative subheaders with key tips
- An elegant conclusion
- Recommended Meta Title and Meta Description for the blog page at the very end."""
        return await query_gemini(prompt, api_key=api_key)

    @staticmethod
    async def generate_faqs(service_name: str, service_description: str, api_key: str = None) -> str:
        prompt = f"Generate 5 frequently asked questions and professional answers for a luxury beauty salon's website regarding the service: '{service_name}'. Service Details: '{service_description}'."
        return await query_gemini(prompt, api_key=api_key)

    @staticmethod
    async def suggest_content(page_area: str, description: str, api_key: str = None) -> str:
        prompt = f"Provide 3 high-quality website copy suggestions for the '{page_area}' section of a luxury beauty parlor website based on this context: '{description}'. The copy should be captivating and premium."
        return await query_gemini(prompt, api_key=api_key)

