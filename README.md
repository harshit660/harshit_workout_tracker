# Harshit Workout Tracker

A small full-stack workout tracker built with Python, Flask, and HarperDB.

Inspired by the structure of Patrick Loeber's `fitness-app-python-harperdb`, this version separates the web API, HarperDB repository layer, and YouTube helper so it is easier to extend.

## Features

- Add favorite workouts
- Browse all saved workouts
- Edit workout details
- Delete workouts
- Mark workouts as favorites
- Store workout data in HarperDB
- Paste a YouTube URL to generate a demo link + thumbnail
- Simple browser UI
- JSON API for backend testing

## Project structure

```text
harshit-workout-tracker/
├── app.py
├── config.py
├── database.py
├── youtube.py
├── requirements.txt
├── .env.example
├── schema.sql
├── README.md
├── templates/
│   └── index.html
└── static/
    ├── app.js
    └── style.css
```

## 1. Create the Python environment

Windows PowerShell:

```powershell
python -m venv .venv
.venv\Scripts\Activate.ps1
pip install -r requirements.txt
```

macOS/Linux:

```bash
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
```

## 2. Start Harper

You can run Harper locally with its CLI, or use Harper Fabric. For local development, the current Harper docs recommend installing Harper through npm and starting it with the `harper` CLI.

Example:

```bash
npm install -g harper
harper
```

The local Studio is normally available at:

```text
http://localhost:9925
```

## 3. Configure Harper credentials

Copy `.env.example` to `.env` and update the password:

```text
HARPER_URL=http://127.0.0.1:9925
HARPER_USERNAME=HDB_ADMIN
HARPER_PASSWORD=your-password
HARPER_SCHEMA=fitness
HARPER_TABLE=workouts
PORT=5000
```

Create the `fitness.workouts` table in Harper Studio/CLI using `schema.sql`, or create the schema/table manually with equivalent fields.

## 4. Run the app

```bash
python app.py
```

Open:

```text
http://127.0.0.1:5000
```

## API endpoints

```text
GET    /api/health
GET    /api/workouts
GET    /api/workouts/<id>
POST   /api/workouts
PUT    /api/workouts/<id>
DELETE /api/workouts/<id>
POST   /api/youtube
```

## Example POST

```json
{
  "title": "Push Day",
  "description": "Chest, shoulders and triceps",
  "category": "Strength",
  "difficulty": "Intermediate",
  "duration_minutes": 45,
  "sets": 4,
  "reps": 10,
  "video_url": "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
  "favorite": true
}
```

## Notes

The YouTube helper intentionally avoids requiring a YouTube Data API key. It extracts a video ID from common YouTube URL formats and builds the standard thumbnail/embed URLs.

For production, move HarperDB credentials into a secret manager and put Flask behind a production WSGI server.
