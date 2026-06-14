from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from typing import Optional
from services.gemini import call_gemini_json
from models.database import get_db
import json

router = APIRouter()

class AdCopyRequest(BaseModel):
    product: str
    audience: str
    platform: str
    goal: str
    brand_id: Optional[int] = None

class UpdateVariantStatus(BaseModel):
    variant_id: int
    ad_id: int
    status: str  # Testing, Winner, Rejected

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
    return f"Brand: {brand['name']} | Tones: {', '.join(tones)} | Include: {brand['keywords_include']} | Avoid: {brand['keywords_avoid']}"

@router.post("/generate")
def generate_ad_copy(req: AdCopyRequest):
    brand_ctx = get_brand_context(req.brand_id)
    
    prompt = f"""
{f'Brand Context: {brand_ctx}' if brand_ctx else ''}
Product/Service: {req.product}
Target Audience: {req.audience}
Platform: {req.platform}
Goal: {req.goal}

Generate 5 distinct ad copy variants optimized for {req.platform}.
Each variant must use a DIFFERENT psychological approach.

Return JSON:
{{
  "variants": [
    {{
      "id": 1,
      "headline": "...",
      "description": "...",
      "tone_label": "Emotional",
      "psychology": "Emotional",
      "status": "Testing",
      "ai_score": 82,
      "reasoning": "Why this variant will perform well"
    }},
    {{
      "id": 2,
      "headline": "...",
      "description": "...",
      "tone_label": "Logical",
      "psychology": "Logical",
      "status": "Testing",
      "ai_score": 78,
      "reasoning": "..."
    }},
    {{
      "id": 3,
      "headline": "...",
      "description": "...",
      "tone_label": "Urgency",
      "psychology": "Urgency",
      "status": "Testing",
      "ai_score": 75,
      "reasoning": "..."
    }},
    {{
      "id": 4,
      "headline": "...",
      "description": "...",
      "tone_label": "Social Proof",
      "psychology": "Social Proof",
      "status": "Testing",
      "ai_score": 88,
      "reasoning": "..."
    }},
    {{
      "id": 5,
      "headline": "...",
      "description": "...",
      "tone_label": "Curiosity",
      "psychology": "Curiosity",
      "status": "Testing",
      "ai_score": 71,
      "reasoning": "..."
    }}
  ],
  "top_recommendation": {{
    "variant_id": 4,
    "reasoning": "One sentence explaining why variant 4 is predicted to perform best"
  }},
  "platform_insights": "Brief note on {req.platform} best practices for this goal"
}}
"""
    result = call_gemini_json(prompt)
    
    # Save to DB
    db = get_db()
    c = db.cursor()
    c.execute("""INSERT INTO ad_variants (brand_id, product, audience, platform, goal, variants)
                VALUES (?, ?, ?, ?, ?, ?)""",
              (req.brand_id, req.product, req.audience, req.platform, req.goal, json.dumps(result)))
    db.commit()
    ad_id = c.lastrowid
    db.close()
    
    result["ad_id"] = ad_id
    return result

@router.get("/history")
def get_ad_history(brand_id: Optional[int] = None):
    db = get_db()
    c = db.cursor()
    if brand_id:
        c.execute("SELECT * FROM ad_variants WHERE brand_id = ? ORDER BY created_at DESC", (brand_id,))
    else:
        c.execute("SELECT * FROM ad_variants ORDER BY created_at DESC LIMIT 20")
    rows = [dict(row) for row in c.fetchall()]
    for row in rows:
        row["variants"] = json.loads(row["variants"]) if row["variants"] else {}
    db.close()
    return rows
