# Analytics & Logging

## Overview

The "Name Places Until Failure" game includes a comprehensive analytics system that collects and visualizes gameplay data. All data is stored in a persistent SQLite database (`data/analytics.db`) on Docker volumes.

## Features

### Public Analytics Dashboard
Access the dashboard at `/analytics.html`:
- **Summary statistics** — Total games, places named, difficulty breakdown
- **Top places** — Most frequently guessed cities/places with population counts
- **Top states** — States with the most named places
- **Recent games** — List of all recent plays with timestamps, difficulty, and scores

### Automatic Logging
Each time a player completes a game:
1. The client sends a play summary to the server via `POST /api/log-play`
2. The summary includes: difficulty, duration, total guesses, population sum, and individual place list
3. The server stores this in SQLite (plays table) and individual guesses (guesses table)

### Privacy
- **IP addresses** are logged (useful for future geolocation analysis) but are not displayed on the public dashboard
- **User-Agent strings** are logged for debugging but not shown publicly
- **No user authentication** is required to view analytics (it's completely public)

---

## Database Schema

### `plays` Table
Stores one record per completed game:
```sql
CREATE TABLE plays (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  ts TEXT NOT NULL,
  ip TEXT,
  user_agent TEXT,
  difficulty TEXT NOT NULL,
  duration_seconds INTEGER,
  total_guesses INTEGER NOT NULL,
  total_population INTEGER NOT NULL,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);
```

**Columns:**
- `id` — Unique game identifier
- `ts` — ISO timestamp when the game was logged
- `ip` — Client IP address
- `user_agent` — Browser/client identifier
- `difficulty` — 'easy', 'medium', or 'hard'
- `duration_seconds` — How long the game lasted (from start to end)
- `total_guesses` — Number of places successfully named
- `total_population` — Sum of population of all named places
- `created_at` — When the record was inserted

### `guesses` Table
Stores individual place names for each game:
```sql
CREATE TABLE guesses (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  play_id INTEGER NOT NULL,
  name TEXT NOT NULL,
  state TEXT NOT NULL,
  population INTEGER,
  FOREIGN KEY (play_id) REFERENCES plays(id) ON DELETE CASCADE
);
```

**Columns:**
- `id` — Unique guess identifier
- `play_id` — Foreign key to the parent game in `plays`
- `name` — Place/city name (cleaned, without suffixes)
- `state` — Two-letter state code
- `population` — Place population (from gazetteer)

---

## API Endpoints

### `GET /api/analytics/summary`
Returns overall statistics.

**Response:**
```json
{
  "totalPlays": 42,
  "totalGuesses": 256,
  "avgGuesses": 6.1,
  "byDifficulty": [
    { "difficulty": "medium", "count": 25 },
    { "difficulty": "easy", "count": 12 },
    { "difficulty": "hard", "count": 5 }
  ]
}
```

---

### `GET /api/analytics/top-places?limit=100`
Returns the most frequently named places.

**Query Parameters:**
- `limit` (default: 100) — Maximum number of results

**Response:**
```json
{
  "topPlaces": [
    { "name": "Austin", "state": "TX", "count": 12, "total_population": 1200000 },
    { "name": "Denver", "state": "CO", "count": 10, "total_population": 700000 },
    ...
  ]
}
```

---

### `GET /api/analytics/top-states?limit=50`
Returns states with the most named places.

**Query Parameters:**
- `limit` (default: 50) — Maximum number of results

**Response:**
```json
{
  "topStates": [
    { "state": "TX", "count": 45, "total_population": 5000000 },
    { "state": "CA", "count": 40, "total_population": 4500000 },
    ...
  ]
}
```

---

### `GET /api/analytics/recent?limit=100`
Returns recent games.

**Query Parameters:**
- `limit` (default: 100) — Maximum number of results

**Response:**
```json
{
  "plays": [
    {
      "id": 1,
      "ts": "2025-02-23T16:54:00Z",
      "difficulty": "medium",
      "duration_seconds": 45,
      "total_guesses": 5,
      "total_population": 250000,
      "created_at": "2025-02-23T16:54:05Z"
    },
    ...
  ]
}
```

---

### `GET /api/analytics/play/:id`
Returns detailed information about a specific game, including all places named.

**Response:**
```json
{
  "id": 1,
  "ts": "2025-02-23T16:54:00Z",
  "difficulty": "medium",
  "duration_seconds": 45,
  "total_guesses": 5,
  "total_population": 250000,
  "created_at": "2025-02-23T16:54:05Z",
  "guesses": [
    { "name": "Austin", "state": "TX", "population": 100000 },
    { "name": "Houston", "state": "TX", "population": 150000 },
    ...
  ]
}
```

---

## Client-Side Logging

The client (`public/game.js`) automatically logs plays when a game ends:

```javascript
// In displayResults() function:
(async () => {
  const payload = {
    difficulty: gameState.difficulty,
    durationSeconds: time_elapsed,
    totalGuesses: gameState.citiesNamed.length,
    totalPopulation: sum_of_populations,
    guesses: [...]  // Array of {name, state, population}
  };

  await fetch('/api/log-play', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });
})();
```

This is a "fire-and-forget" request — any errors are silently logged to console and don't affect the game UI.

---

## Docker Volume Persistence

The SQLite database is persisted via a Docker named volume:

**docker-compose.yml:**
```yaml
volumes:
  db-volume:
    driver: local

services:
  app:
    volumes:
      - ./data:/app/data
      - db-volume:/app/data/db
```

The database file (`analytics.db`) lives inside the `/app/data/db` directory within the container, which is mounted to the `db-volume` on your Docker host.

### Accessing the Database from Host

```bash
# Extract the database file from the volume
docker run -it --rm \
  -v cities-until-failure_db-volume:/data \
  alpine cat /data/analytics.db > analytics.db

# Or use sqlite3 to query directly (if you have it installed):
docker exec places-until-failure sqlite3 /app/data/db/analytics.db "SELECT * FROM plays LIMIT 5;"
```

---

## Future Enhancements

Possible additions to the analytics system:

1. **Admin Dashboard** — Restrict analytics view to authenticated admins
2. **IP Geolocation** — Map plays to geographic regions (requires external IP lookup service or local DB)
3. **Leaderboard** — Show top players by score over time periods (requires tracking player identities)
4. **CSV Export** — Download all analytics data as CSV
5. **Charts & Graphs** — Add charting library (Chart.js, D3.js) to visualize trends
6. **Play-by-Play Logs** — Export full details of each guess and timing
7. **Performance Metrics** — Track average difficulty chosen, win rates, etc.
8. **Webhooks** — Send play data to external services (Slack, Discord) in real-time

---

## Troubleshooting

### Database Not Persisting
Ensure the Docker volume is properly mounted:
```bash
docker volume ls | grep cities
docker inspect <volume-name>
```

### Analytics Page Shows "No data yet"
Check that plays have been logged:
```bash
sqlite3 data/analytics.db "SELECT COUNT(*) FROM plays;"
```

### API Returns Empty Arrays
1. Verify the database file exists and is readable
2. Check server logs: `docker-compose logs app | tail -20`
3. Try logging a test play: See the curl examples in the **Testing** section

---

## Testing

### Test Logging a Play
```bash
curl -X POST http://localhost:3000/api/log-play \
  -H "Content-Type: application/json" \
  -d '{
    "difficulty": "medium",
    "durationSeconds": 45,
    "totalGuesses": 5,
    "totalPopulation": 250000,
    "guesses": [
      {"name": "Austin", "state": "TX", "population": 100000}
    ]
  }'
```

### Test Analytics Summary
```bash
curl http://localhost:3000/api/analytics/summary
```

### Query Database Directly
```bash
sqlite3 data/analytics.db "SELECT * FROM plays;"
sqlite3 data/analytics.db "SELECT name, state, COUNT(*) as count FROM guesses GROUP BY name, state ORDER BY count DESC LIMIT 10;"
```
