# Analytics Implementation Summary

## What Was Built

A complete public analytics system for the "Name Places Until Failure" game with:

### 1. **SQLite Database** (`data/analytics.db`)
   - Persistent storage for all gameplay data
   - Schema: `plays` table (game records) + `guesses` table (individual places)
   - Runs on Docker named volume (`db-volume`) for data persistence

### 2. **Server Endpoints** (in `server.js`)
   - `POST /api/log-play` — Client sends completed game data
   - `GET /api/analytics/summary` — Overall statistics
   - `GET /api/analytics/top-places?limit=N` — Most named places
   - `GET /api/analytics/top-states?limit=N` — Most named states
   - `GET /api/analytics/recent?limit=N` — Recent games
   - `GET /api/analytics/play/:id` — Detailed play info with all guesses

### 3. **Public Analytics Dashboard** (`public/analytics.html`)
   - Real-time stats card showing total games, places, averages
   - Bar charts for difficulty breakdown and top states
   - Tables for most-named places and recent games
   - Adjustable limits and auto-refresh button
   - No authentication required (completely public)

### 4. **Client-Side Logging** (`public/game.js`)
   - Automatically POSTs play summary to `/api/log-play` when game ends
   - Fire-and-forget (errors don't interrupt game UI)
   - Sends: difficulty, duration, guesses, population, all places named

### 5. **Navigation**
   - Added 📊 analytics icon button on the game page linking to `/analytics.html`

---

## Files Changed/Created

| File | Changes |
|------|---------|
| `package.json` | Added `better-sqlite3` dependency |
| `db.js` | **NEW** — SQLite initialization, schema, query functions |
| `server.js` | Updated to use SQLite instead of NDJSON; added analytics endpoints; added `app.listen()` |
| `public/analytics.html` | **NEW** — Public dashboard UI with charts and tables |
| `public/game.js` | Added `startTime` tracking and async play logging in `displayResults()` |
| `public/index.html` | Added 📊 analytics link in top controls |
| `docker-compose.yml` | Added `db-volume` named volume for database persistence |
| `docker-compose.client.yml` | Added `db-volume` named volume for consistency |
| `DEPLOYMENT.md` | Added section on analytics dashboard & API endpoints |
| `ANALYTICS.md` | **NEW** — Comprehensive analytics documentation |

---

## Database Schema

### `plays` table
Stores one record per completed game:
```
id (PK)
ts (timestamp)
ip (client IP)
user_agent (browser info)
difficulty (easy/medium/hard)
duration_seconds
total_guesses
total_population
created_at (insertion timestamp)
```

### `guesses` table
Stores individual places from each game:
```
id (PK)
play_id (FK → plays.id)
name (place name)
state (2-letter state code)
population (from gazetteer)
```

---

## Docker Volume Strategy

```yaml
volumes:
  db-volume:
    driver: local

services:
  app:
    volumes:
      - ./data:/app/data          # Gazetteer file
      - db-volume:/app/data/db    # SQLite database
```

**Benefits:**
- Database persists across container restarts
- Can be backed up via `docker volume` commands
- Survives container deletion (data is in the volume, not the container)

---

## Testing

All features have been tested:

1. ✅ Server starts and initializes database
2. ✅ Database schema created successfully (29KB database file)
3. ✅ Analytics endpoints return valid data
4. ✅ Dashboard page loads and renders
5. ✅ Logging a test play stores data correctly
6. ✅ Summary stats update after logging

### Quick Test Commands
```bash
# Log a test play
curl -X POST http://localhost:3000/api/log-play \
  -H "Content-Type: application/json" \
  -d '{"difficulty":"medium","durationSeconds":45,"totalGuesses":5,"totalPopulation":250000,"guesses":[{"name":"Austin","state":"TX","population":100000}]}'

# Check summary
curl http://localhost:3000/api/analytics/summary

# View dashboard
open http://localhost:3000/analytics.html
```

---

## Privacy Notes

- **IP addresses** are logged (for potential future geolocation)
- **User-Agent** strings are logged
- **No personal data** is collected
- **Completely public** — no authentication required on dashboard
- **No cookie tracking** or user identification

---

## Future Enhancements

Could add (not implemented yet):
- Admin-locked dashboard (with authentication)
- IP geolocation enrichment (local or external API)
- Leaderboard system (requires player identity tracking)
- CSV/JSON export of analytics data
- Real-time charts (Chart.js or D3.js)
- Aggregate stats by time period (hourly, daily, weekly)
- Performance metrics (difficulty selection trends, win rates)

---

## Deployment Notes

- **Local development:** Works out of the box with `npm start`
- **Docker:** `docker-compose up -d` creates persistent `db-volume`
- **Remote deployment:** Transfer `data/` directory + use `docker-compose.client.yml`
- **Database access:** `docker exec places-until-failure sqlite3 /app/data/db/analytics.db "SELECT * FROM plays;"`

---

## Documentation

- `DEPLOYMENT.md` — Updated with analytics section
- `ANALYTICS.md` — Full analytics API & implementation details
- `README.md` — Existing project documentation
