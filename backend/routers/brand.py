from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from typing import List, Optional
from models.database import get_db
from services.gemini import call_gemini_json
import json

router = APIRouter()

class BrandCreate(BaseModel):
    name: str
    industry: str
    target_age: str
    target_interests: str
    target_pain_points: str
    tones: List[str]
    keywords_include: str
    keywords_avoid: str

class CampaignCreate(BaseModel):
    brand_id: int
    name: str
    goal: str
    duration: str
    platforms: List[str]

@router.post("/")
def create_brand(brand: BrandCreate):
    db = get_db()
    c = db.cursor()
    c.execute("""
        INSERT INTO brands (name, industry, target_age, target_interests, target_pain_points, tones, keywords_include, keywords_avoid)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    """, (brand.name, brand.industry, brand.target_age, brand.target_interests,
          brand.target_pain_points, json.dumps(brand.tones), brand.keywords_include, brand.keywords_avoid))
    db.commit()
    brand_id = c.lastrowid
    db.close()
    return {"id": brand_id, "message": "Brand created successfully"}

@router.get("/")
def list_brands():
    db = get_db()
    c = db.cursor()
    c.execute("SELECT * FROM brands ORDER BY created_at DESC")
    brands = [dict(row) for row in c.fetchall()]
    for b in brands:
        b["tones"] = json.loads(b["tones"]) if b["tones"] else []
    db.close()
    return brands

@router.get("/{brand_id}")
def get_brand(brand_id: int):
    db = get_db()
    c = db.cursor()
    c.execute("SELECT * FROM brands WHERE id = ?", (brand_id,))
    row = c.fetchone()
    if not row:
        raise HTTPException(status_code=404, detail="Brand not found")
    brand = dict(row)
    brand["tones"] = json.loads(brand["tones"]) if brand["tones"] else []
    db.close()
    return brand

@router.post("/campaign")
def create_campaign(campaign: CampaignCreate):
    db = get_db()
    c = db.cursor()
    
    # Get brand context for AI validation
    c.execute("SELECT * FROM brands WHERE id = ?", (campaign.brand_id,))
    brand = dict(c.fetchone())
    tones = json.loads(brand["tones"]) if brand["tones"] else []

    # AI validates tone vs platform fit
    platforms_str = ", ".join(campaign.platforms)
    tones_str = ", ".join(tones)
    
    validation = call_gemini_json(f"""
    Brand: {brand['name']}
    Tones: {tones_str}
    Campaign Goal: {campaign.goal}
    Target Platforms: {platforms_str}
    
    Validate if the brand tones suit the selected platforms and campaign goal.
    Return JSON: {{
        "valid": true/false,
        "warnings": ["warning1", "warning2"],
        "suggestions": ["suggestion1", "suggestion2"],
        "overall_fit_score": 85
    }}
    """)
    
    c.execute("""
        INSERT INTO campaigns (brand_id, name, goal, duration, platforms)
        VALUES (?, ?, ?, ?, ?)
    """, (campaign.brand_id, campaign.name, campaign.goal, campaign.duration, json.dumps(campaign.platforms)))
    db.commit()
    campaign_id = c.lastrowid
    db.close()
    
    return {"id": campaign_id, "message": "Campaign created", "ai_validation": validation}

@router.get("/campaigns/{brand_id}")
def get_campaigns(brand_id: int):
    db = get_db()
    c = db.cursor()
    c.execute("SELECT * FROM campaigns WHERE brand_id = ? ORDER BY created_at DESC", (brand_id,))
    campaigns = [dict(row) for row in c.fetchall()]
    for camp in campaigns:
        camp["platforms"] = json.loads(camp["platforms"]) if camp["platforms"] else []
    db.close()
    return campaigns
