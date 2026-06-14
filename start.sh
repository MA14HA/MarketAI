#!/bin/bash

echo "🚀 Starting MarketAI..."

# Check for GEMINI_API_KEY
if [ ! -f backend/.env ]; then
  echo "❌ backend/.env not found. Copy backend/.env.example and add your GEMINI_API_KEY"
  exit 1
fi

# Start backend
echo "▶ Starting FastAPI backend on port 8000..."
cd backend
source venv/bin/activate 2>/dev/null || python -m venv venv && source venv/bin/activate
pip install -r requirements.txt -q
uvicorn main:app --reload --port 8000 &
BACKEND_PID=$!

# Start frontend
echo "▶ Starting React frontend on port 5173..."
cd ../frontend
npm install -q
npm run dev &
FRONTEND_PID=$!

echo ""
echo "✅ MarketAI is running!"
echo "   Frontend: http://localhost:5173"
echo "   API docs: http://localhost:8000/docs"
echo ""
echo "Press Ctrl+C to stop both servers."

trap "kill $BACKEND_PID $FRONTEND_PID" EXIT
wait
