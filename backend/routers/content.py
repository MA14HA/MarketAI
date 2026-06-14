from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from typing import Optional
from models.database import get_db
from services.gemini import call_gemini_json
import json

router = APIRouter()

class ContentGenerateRequest(BaseModel):
    topic: str
    brand_id: Optional[int] = None
    campaign_id: Optional[int] = None

class RefineRequest(BaseModel):
    content: str
    instruction: str
    brand_id: Optional[int] = None

def get_brand_context(brand_id: Optional[int]) -> str:
    if not brand_id:
        return ""
    db = get_db()
    c = db.cursor()
    c.execute("SELECT * FROM brands WHERE id = ?", (brand_id,))
    row = c.fetchone()
    db.close()
    if not row:
        return ""
    brand = dict(row)
    tones = json.loads(brand["tones"]) if brand["tones"] else []
    return f"""
BRAND CONTEXT (must be respected in ALL outputs):
- Brand: {brand['name']} | Industry: {brand['industry']}
- Target Audience: Age {brand['target_age']}, Interests: {brand['target_interests']}, Pain Points: {brand['target_pain_points']}
- Brand Tones: {', '.join(tones)}
- Keywords to ALWAYS include: {brand['keywords_include']}
- Keywords to NEVER use: {brand['keywords_avoid']}
"""

@router.post("/generate")
def generate_all_content(req: ContentGenerateRequest):
    brand_ctx = get_brand_context(req.brand_id)
    
    system = f"""You are an expert marketing content strategist and copywriter.
{brand_ctx}
Generate high-quality, platform-native marketing content. Each piece must feel authentic to that platform's culture and style."""

    prompt = f"""
Campaign Topic / Brief: {req.topic}

Generate a complete content package. Return as JSON with this exact structure:
{{
  "linkedin_posts": [
    {{"type": "thought_leadership", "content": "..."}},
    {{"type": "story_based", "content": "..."}},
    {{"type": "direct_cta", "content": "..."}}
  ],
  "instagram": {{
    "with_emojis": {{"caption": "...", "hashtags": ["#tag1", "#tag2"]}},
    "without_emojis": {{"caption": "...", "hashtags": ["#tag1", "#tag2"]}}
  }},
  "twitter_posts": [
    {{"angle": "stat", "content": "..."}},
    {{"angle": "question", "content": "..."}},
    {{"angle": "hot_take", "content": "..."}},
    {{"angle": "tip", "content": "..."}},
    {{"angle": "announcement", "content": "..."}}
  ],
  "video_scripts": {{
    "thirty_sec": {{"hook": "...", "body": "...", "cta": "..."}},
    "sixty_sec": {{"hook": "...", "body": "...", "cta": "..."}}
  }},
  "email_newsletter": {{
    "subject_line": "...",
    "body": "...",
    "cta": "..."
  }},
  "blog_outline": {{
    "h1": "...",
    "sections": [
      {{"h2": "...", "key_points": ["point1", "point2"], "word_count": 200}}
    ],
    "total_word_count": 1500
  }},
  "google_ads": [
    {{"headline": "...", "description": "..."}},
    {{"headline": "...", "description": "..."}},
    {{"headline": "...", "description": "..."}}
  ],
  "seo_meta": {{
    "title": "...",
    "description": "..."
  }}
}}
"""
    result = call_gemini_json(prompt, system)
    
    # Save content pieces to DB if campaign_id provided
    if req.campaign_id and req.brand_id:
        db = get_db()
        c = db.cursor()
        for post in result.get("linkedin_posts", []):
            c.execute("""INSERT INTO content_pieces (campaign_id, brand_id, content_type, platform, content, topic)
                        VALUES (?, ?, ?, ?, ?, ?)""",
                      (req.campaign_id, req.brand_id, post["type"], "LinkedIn", post["content"], req.topic))
        for post in result.get("twitter_posts", []):
            c.execute("""INSERT INTO content_pieces (campaign_id, brand_id, content_type, platform, content, topic)
                        VALUES (?, ?, ?, ?, ?, ?)""",
                      (req.campaign_id, req.brand_id, post["angle"], "Twitter", post["content"], req.topic))
        db.commit()
        db.close()
    
    return result

@router.post("/refine")
def refine_content(req: RefineRequest):
    brand_ctx = get_brand_context(req.brand_id)
    system = f"You are an expert marketing copywriter.{brand_ctx}"
    prompt = f"""
Original content:
{req.content}

Instruction: {req.instruction}

Rewrite the content following the instruction exactly. Maintain the brand context and tone.
Return JSON: {{"refined_content": "..."}}
"""
    result = call_gemini_json(prompt, system)
    return result

@router.post("/regenerate")
def regenerate_piece(req: dict):
    brand_ctx = get_brand_context(req.get("brand_id"))
    system = f"You are an expert marketing copywriter.{brand_ctx}"
    prompt = f"""
Regenerate this marketing content for platform: {req.get('platform', 'general')}
Content type: {req.get('content_type', 'post')}
Topic: {req.get('topic', '')}

Create a fresh, different version. Return JSON: {{"content": "..."}}
"""
    return call_gemini_json(prompt, system)
