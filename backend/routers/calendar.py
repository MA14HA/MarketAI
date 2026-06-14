from fastapi import APIRouter
from pydantic import BaseModel
from typing import Optional, List
from services.gemini import call_gemini_json
from models.database import get_db
import json

router = APIRouter()

class ScheduleContent(BaseModel):
    content_id: int
    scheduled_date: str
    platform: str

class UpdateStatus(BaseModel):
    content_id: int
    status: str  # Draft, Ready, Scheduled, Published

class AIScheduleRequest(BaseModel):
    brand_id: int
    campaign_id: int
    start_date: str
    end_date: str
    platforms: List[str]

@router.get("/")
def get_calendar(brand_id: Optional[int] = None, campaign_id: Optional[int] = None):
    db = get_db()
    c = db.cursor()
    query = "SELECT * FROM content_pieces WHERE scheduled_date IS NOT NULL"
    params = []
    if brand_id:
        query += " AND brand_id = ?"
        params.append(brand_id)
    if campaign_id:
        query += " AND campaign_id = ?"
        params.append(campaign_id)
    query += " ORDER BY scheduled_date ASC"
    c.execute(query, params)
    items = [dict(row) for row in c.fetchall()]
    db.close()
    return items

@router.get("/unscheduled")
def get_unscheduled(brand_id: Optional[int] = None):
    db = get_db()
    c = db.cursor()
    query = "SELECT * FROM content_pieces WHERE (scheduled_date IS NULL OR scheduled_date = '') AND status != 'Published'"
    params = []
    if brand_id:
        query += " AND brand_id = ?"
        params.append(brand_id)
    c.execute(query, params)
    items = [dict(row) for row in c.fetchall()]
    db.close()
    return items

@router.put("/schedule")
def schedule_content(req: ScheduleContent):
    db = get_db()
    c = db.cursor()
    c.execute("UPDATE content_pieces SET scheduled_date = ?, status = 'Scheduled', platform = ? WHERE id = ?",
              (req.scheduled_date, req.platform, req.content_id))
    db.commit()
    db.close()
    return {"message": "Content scheduled"}

@router.put("/status")
def update_status(req: UpdateStatus):
    db = get_db()
    c = db.cursor()
    c.execute("UPDATE content_pieces SET status = ? WHERE id = ?", (req.status, req.content_id))
    db.commit()
    db.close()
    return {"message": "Status updated"}

@router.post("/ai-schedule")
def ai_suggest_schedule(req: AIScheduleRequest):
    platforms_str = ", ".join(req.platforms)
    result = call_gemini_json(f"""
You are a social media scheduling expert.
Campaign period: {req.start_date} to {req.end_date}
Platforms: {platforms_str}

Create an optimal content posting schedule based on platform best practices.
Return JSON:
{{
  "schedule_suggestions": [
    {{"platform": "LinkedIn", "best_days": ["Tuesday", "Wednesday", "Thursday"], "best_times": ["8:00 AM", "12:00 PM"], "frequency": "3x per week", "rationale": "..."}},
    {{"platform": "Instagram", "best_days": ["Monday", "Wednesday", "Friday"], "best_times": ["11:00 AM", "7:00 PM"], "frequency": "5x per week", "rationale": "..."}},
    {{"platform": "Twitter", "best_days": ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"], "best_times": ["9:00 AM", "1:00 PM", "5:00 PM"], "frequency": "Daily", "rationale": "..."}}
  ],
  "content_gaps_warning": "Ensure you have at least 2 pieces per week per platform to maintain engagement.",
  "campaign_tips": ["tip1", "tip2", "tip3"]
}}
""")
    return result

@router.get("/export")
def export_calendar(brand_id: Optional[int] = None):
    db = get_db()
    c = db.cursor()
    query = "SELECT * FROM content_pieces ORDER BY scheduled_date ASC"
    params = []
    if brand_id:
        query = "SELECT * FROM content_pieces WHERE brand_id = ? ORDER BY scheduled_date ASC"
        params.append(brand_id)
    c.execute(query, params)
    items = [dict(row) for row in c.fetchall()]
    db.close()
    
    # Build CSV string
    if not items:
        return {"csv": "No content found"}
    
    headers = ["id", "platform", "content_type", "status", "scheduled_date", "topic", "content"]
    rows = [",".join(headers)]
    for item in items:
        row = [str(item.get(h, "") or "").replace(",", ";").replace("\n", " ") for h in headers]
        rows.append(",".join(row))
    
    return {"csv": "\n".join(rows)}
