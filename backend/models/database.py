import sqlite3
import json
from pathlib import Path

DB_PATH = Path(__file__).parent.parent / "marketai.db"

def get_db():
    conn = sqlite3.connect(str(DB_PATH))
    conn.row_factory = sqlite3.Row
    return conn

def init_db():
    conn = get_db()
    c = conn.cursor()
    
    c.executescript("""
        CREATE TABLE IF NOT EXISTS brands (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT NOT NULL,
            industry TEXT,
            target_age TEXT,
            target_interests TEXT,
            target_pain_points TEXT,
            tones TEXT,
            keywords_include TEXT,
            keywords_avoid TEXT,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        );

        CREATE TABLE IF NOT EXISTS campaigns (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            brand_id INTEGER,
            name TEXT NOT NULL,
            goal TEXT,
            duration TEXT,
            platforms TEXT,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (brand_id) REFERENCES brands(id)
        );

        CREATE TABLE IF NOT EXISTS content_pieces (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            campaign_id INTEGER,
            brand_id INTEGER,
            content_type TEXT,
            platform TEXT,
            content TEXT,
            status TEXT DEFAULT 'Draft',
            scheduled_date TEXT,
            topic TEXT,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (campaign_id) REFERENCES campaigns(id)
        );

        CREATE TABLE IF NOT EXISTS ad_variants (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            brand_id INTEGER,
            product TEXT,
            audience TEXT,
            platform TEXT,
            goal TEXT,
            variants TEXT,
            status TEXT DEFAULT 'Testing',
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        );

        CREATE TABLE IF NOT EXISTS sentiment_analyses (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            brand_id INTEGER,
            name TEXT,
            raw_feedback TEXT,
            result TEXT,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        );
    """)
    conn.commit()
    conn.close()

init_db()
