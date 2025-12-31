#!/bin/bash

echo "📦 Installing all dependencies..."
echo ""

PROJECT_DIR="$HOME/beyondchats-assignment"
cd "$PROJECT_DIR"

# Install Backend Dependencies
echo "⚙️  Installing backend dependencies..."
cd backend-nodejs
npm install
echo "✅ Backend dependencies installed"
echo ""

# Install AI Updater Dependencies
echo "🤖 Installing AI updater dependencies..."
cd ../ai-updater
npm install
echo "✅ AI updater dependencies installed"
echo ""

# Install Frontend Dependencies
echo "🎨 Installing frontend dependencies..."
cd ../frontend-react
npm install
echo "✅ Frontend dependencies installed"
echo ""

# Setup Database
echo "🗄️  Setting up database..."
cd ../backend-nodejs
npx prisma generate
npx prisma migrate dev --name init
echo "✅ Database setup complete"
echo ""

echo "🎉 All dependencies installed successfully!"
echo ""
echo "Next step: Run ./run-project.sh to start all services"
