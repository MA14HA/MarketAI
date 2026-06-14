from fastapi import APIRouter
from pydantic import BaseModel
from typing import Optional
from services.gemini import call_gemini_json
from models.database import get_db
import json

router = APIRouter()

class RepurposeRequest(BaseModel):
    asset_name: str
    asset_type: str  # blog_post, podcast_transcript, webinar_transcript
    content: str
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
BRAND CONTEXT:
- Brand: {brand['name']} | Industry: {brand['industry']}
- Tones: {', '.join(tones)}
- Include keywords: {brand['keywords_include']}
- Avoid keywords: {brand['keywords_avoid']}
"""

@router.post("/")
def repurpose_content(req: RepurposeRequest):
    brand_ctx = get_brand_context(req.brand_id)
    
    system = f"""You are an expert content repurposing strategist.
{brand_ctx}
Transform long-form content into high-value multi-format marketing assets.
Always add attribution note: 'Based on {req.asset_name}'"""

    prompt = f"""
Asset Name: {req.asset_name}
Asset Type: {req.asset_type}

Original Content:
{req.content[:8000]}

Extract maximum value and repurpose this content. Return JSON:
{{
  "key_insights": ["insight1", "insight2", "insight3", "insight4", "insight5"],
  "quotable_lines": ["quote1", "quote2", "quote3"],
  "main_argument_summary": "...",
  "coverage_map": [
    {{"section": "intro", "usage_percentage": 30, "used_for": ["LinkedIn post", "Twitter stat"]}},
    {{"section": "main_body", "usage_percentage": 60, "used_for": ["Email newsletter", "Blog outline"]}},
    {{"section": "conclusion", "usage_percentage": 10, "used_for": ["CTA copy"]}}
  ],
  "repurposed_content": {{
    "linkedin_posts": [
      {{"type": "thought_leadership", "content": "... [Based on {req.asset_name}]"}},
      {{"type": "story_based", "content": "... [Based on {req.asset_name}]"}},
      {{"type": "direct_cta", "content": "... [Based on {req.asset_name}]"}}
    ],
    "twitter_posts": [
      {{"angle": "stat", "content": "..."}},
      {{"angle": "question", "content": "..."}},
      {{"angle": "tip", "content": "..."}},
      {{"angle": "hot_take", "content": "..."}},
      {{"angle": "announcement", "content": "..."}}
    ],
    "instagram_caption": "... [Based on {req.asset_name}]",
    "email_subject": "...",
    "email_body": "...",
    "blog_outline": {{
      "h1": "...",
      "sections": [{{"h2": "...", "key_points": ["..."], "word_count": 200}}]
    }}
  }}
}}
"""
    return call_gemini_json(prompt, system)
