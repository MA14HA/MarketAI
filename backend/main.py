from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from routers import brand, content, repurpose, adcopy, sentiment, calendar


app = FastAPI(title="MarketAI - AI Marketing Intelligence Engine", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(brand.router, prefix="/api/brand", tags=["Brand & Campaign"])
app.include_router(content.router, prefix="/api/content", tags=["Content Generation"])
app.include_router(repurpose.router, prefix="/api/repurpose", tags=["Content Repurposing"])
app.include_router(adcopy.router, prefix="/api/adcopy", tags=["Ad Copy & A/B Testing"])
app.include_router(sentiment.router, prefix="/api/sentiment", tags=["Sentiment Intelligence"])
app.include_router(calendar.router, prefix="/api/calendar", tags=["Content Calendar"])

@app.get("/")
def root():
    return {"message": "MarketAI API is running", "docs": "/docs"}
