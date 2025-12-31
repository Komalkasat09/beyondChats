# BeyondChats Full-Stack Assignment

AI-powered article management system with web scraping and content enhancement.
<img width="2940" height="1546" alt="image" src="https://github.com/user-attachments/assets/4c83e9b5-7127-4c94-9137-628f267a4af8" />


## Quick Start

```bash
# 1. Install dependencies
./install-all.sh

# 2. Add your Google AI API key to ai-updater/.env
# Get key from: https://makersuite.google.com/app/apikey

# 3. Run the application
./run-project.sh
```

**Access:** http://localhost:5173

## 📂 Project Structure

```
beyondchats-assignment/
├── backend-nodejs/      # Express API + Web Scraper (Port 8000)
├── ai-updater/          # Google Gemini AI Content Enhancer
├── frontend-react/      # React + Vite + Tailwind UI (Port 5173)
├── install-all.sh       # Install all dependencies
└── run-project.sh       # Start all services
```

## 🔧 Commands

**Scrape articles:**
```bash
cd backend-nodejs && npm run scrape
```

**Run AI content enhancer:**
```bash
cd ai-updater && npm run dev
```

**Stop services:**
Press `Ctrl+C` in the terminal running `./run-project.sh`

## 🛠️ Tech Stack

- **Backend:** Express.js, TypeScript, Prisma, SQLite
- **AI:** Google Gemini 1.5 Flash, Firecrawl API
- **Frontend:** React 18, Vite, Tailwind CSS, React Router

## 📋 API Endpoints

- `GET /api/articles` - List all articles
- `GET /api/articles/:id` - Get article by ID
- `POST /api/articles` - Create article
- `PUT /api/articles/:id` - Update article
- `DELETE /api/articles/:id` - Delete article

## Environment Variables

**backend-nodejs/.env:**
```env
DATABASE_URL="file:./dev.db"
PORT=8000
CORS_ORIGIN=http://localhost:5173,http://localhost:5174
```

**ai-updater/.env:**
```env
GOOGLE_API_KEY=your_api_key_here
GEMINI_MODEL=gemini-1.5-flash
FIRECRAWL_API_KEY=fc-8078e61dd20342f79ef1f6cf0b2ed23c
BACKEND_API_URL=http://localhost:8000/api
```

**frontend-react/.env:**
```env
VITE_API_URL=http://localhost:8000/api
```

## Troubleshooting

**Port already in use:**
```bash
lsof -ti:8000 | xargs kill -9  # Backend
lsof -ti:5173 | xargs kill -9  # Frontend
```

**Reset database:**
```bash
cd backend-nodejs
rm -f prisma/dev.db
npx prisma migrate dev --name init
```

## Features

- Web scraping from BeyondChats blog
- RESTful API with CRUD operations
- AI-powered content enhancement
- Modern responsive UI
- Article comparison (original vs enhanced)
- Reference tracking

## 📄 License

MIT

