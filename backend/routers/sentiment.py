from fastapi import APIRouter
from pydantic import BaseModel
from typing import Optional
from services.gemini import call_gemini_json
from models.database import get_db
import json

router = APIRouter()

class SentimentRequest(BaseModel):
    analysis_name: str
    feedback_text: str
    brand_id: Optional[int] = None

@router.post("/analyze")
def analyze_sentiment(req: SentimentRequest):
    prompt = f"""
Analysis Name: {req.analysis_name}

Customer Feedback / Reviews:
{req.feedback_text[:10000]}

Perform deep sentiment and audience intelligence analysis. Return JSON:
{{
  "overall_sentiment": {{
    "positive_pct": 65,
    "neutral_pct": 20,
    "negative_pct": 15,
    "trend": "improving",
    "score": 72
  }},
  "positive_themes": [
    {{"theme": "...", "count": 12, "example": "..."}},
    {{"theme": "...", "count": 9, "example": "..."}},
    {{"theme": "...", "count": 7, "example": "..."}},
    {{"theme": "...", "count": 5, "example": "..."}},
    {{"theme": "...", "count": 3, "example": "..."}}
  ],
  "negative_themes": [
    {{"theme": "...", "count": 8, "example": "..."}},
    {{"theme": "...", "count": 6, "example": "..."}},
    {{"theme": "...", "count": 4, "example": "..."}},
    {{"theme": "...", "count": 3, "example": "..."}},
    {{"theme": "...", "count": 2, "example": "..."}}
  ],
  "high_impact_comments": [
    {{"comment": "...", "sentiment": "positive", "impact": "high", "reason": "..."}},
    {{"comment": "...", "sentiment": "negative", "impact": "high", "reason": "..."}}
  ],
  "campaign_angles": [
    {{"angle": "...", "rationale": "...", "suggested_platform": "LinkedIn"}},
    {{"angle": "...", "rationale": "...", "suggested_platform": "Instagram"}},
    {{"angle": "...", "rationale": "...", "suggested_platform": "Email"}}
  ],
  "voice_of_customer_summary": "A one-paragraph summary written in the customer's voice, suitable for marketing materials...",
  "word_frequency": [
    {{"word": "great", "count": 45}},
    {{"word": "easy", "count": 32}},
    {{"word": "fast", "count": 28}},
    {{"word": "expensive", "count": 18}},
    {{"word": "helpful", "count": 25}},
    {{"word": "recommend", "count": 20}},
    {{"word": "quality", "count": 15}},
    {{"word": "support", "count": 12}},
    {{"word": "interface", "count": 10}},
    {{"word": "intuitive", "count": 8}}
  ]
}}
"""
    result = call_gemini_json(prompt)
    
    # Save to DB
    db = get_db()
    c = db.cursor()
    c.execute("""INSERT INTO sentiment_analyses (brand_id, name, raw_feedback, result)
                VALUES (?, ?, ?, ?)""",
              (req.brand_id, req.analysis_name, req.feedback_text, json.dumps(result)))
    db.commit()
    analysis_id = c.lastrowid
    db.close()
    
    result["analysis_id"] = analysis_id
    return result

@router.get("/history")
def get_sentiment_history(brand_id: Optional[int] = None):
    db = get_db()
    c = db.cursor()
    if brand_id:
        c.execute("SELECT id, name, created_at FROM sentiment_analyses WHERE brand_id = ? ORDER BY created_at DESC", (brand_id,))
    else:
        c.execute("SELECT id, name, created_at FROM sentiment_analyses ORDER BY created_at DESC LIMIT 20")
    rows = [dict(row) for row in c.fetchall()]
    db.close()
    return rows
