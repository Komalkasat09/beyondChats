#!/bin/bash

echo "🚀 Starting BeyondChats Full-Stack Application..."
echo ""

PROJECT_DIR="$HOME/beyondchats-assignment"

# Function to cleanup background processes on exit
cleanup() {
    echo ""
    echo "🛑 Stopping all services..."
    kill $(jobs -p) 2>/dev/null
    echo "✅ All services stopped"
    exit 0
}

trap cleanup SIGINT SIGTERM

# Start Backend
echo "🔧 Starting Backend API (port 8000)..."
cd "$PROJECT_DIR/backend-nodejs"
npm run dev > backend.log 2>&1 &
BACKEND_PID=$!
echo "   Backend PID: $BACKEND_PID"
echo ""

# Wait for backend to start
sleep 3

# Start Frontend
echo "🎨 Starting Frontend (port 5173)..."
cd "$PROJECT_DIR/frontend-react"
npm run dev > frontend.log 2>&1 &
FRONTEND_PID=$!
echo "   Frontend PID: $FRONTEND_PID"
echo ""

echo "✅ All services started!"
echo ""
echo "📍 Access points:"
echo "   • Frontend:  http://localhost:5173"
echo "   • Backend:   http://localhost:8000"
echo "   • API:       http://localhost:8000/api/articles"
echo ""
echo "📝 Useful commands (in separate terminal windows):"
echo "   • Scrape articles:    cd backend-nodejs && npm run scrape"
echo "   • Run AI updater:     cd ai-updater && npm run dev"
echo ""
echo "💡 Logs are being written to:"
echo "   • backend-nodejs/backend.log"
echo "   • frontend-react/frontend.log"
echo ""
echo "Press Ctrl+C to stop all services"
echo ""

# Wait for background processes
wait
