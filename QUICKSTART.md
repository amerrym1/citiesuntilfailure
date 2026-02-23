# Quick Start Guide

## 🚀 Run Locally (30 seconds)

```bash
cd /home/alex/Documents/citiesuntilfailure
npm install
npm start
```

Then open:
- **Game:** http://localhost:3000
- **Analytics:** http://localhost:3000/analytics.html

## 🐳 Run with Docker (20 seconds)

```bash
cd /home/alex/Documents/citiesuntilfailure
docker-compose up -d
```

Then open:
- **Game:** http://localhost:3000
- **Analytics:** http://localhost:3000/analytics.html

Check logs:
```bash
docker-compose logs -f
```

Stop:
```bash
docker-compose down
```

## 📊 Analytics Features

The `/analytics.html` dashboard shows:
- **Summary:** Total games, total places named, average per game
- **Difficulty Breakdown:** Bar chart showing games by difficulty level
- **Top Places:** Most frequently named cities with population counts
- **Top States:** States with most named places
- **Recent Games:** Sortable list of all recent plays

### Test the Analytics

1. Play a game at http://localhost:3000
2. Name 5-10 places and let the timer run out
3. View analytics at http://localhost:3000/analytics.html
4. Click "🔄 Refresh" to update the data

## 📁 Key Files

| File | Purpose |
|------|---------|
| `server.js` | Express backend with API endpoints |
| `db.js` | SQLite database module |
| `public/index.html` | Main game page |
| `public/game.js` | Game logic + client-side logging |
| `public/analytics.html` | Analytics dashboard |
| `data/analytics.db` | SQLite database (auto-created) |

## 🔗 API Endpoints

```bash
# Get summary stats
curl http://localhost:3000/api/analytics/summary

# Get top places (limit 10)
curl http://localhost:3000/api/analytics/top-places?limit=10

# Get top states
curl http://localhost:3000/api/analytics/top-states?limit=10

# Get recent games (limit 20)
curl http://localhost:3000/api/analytics/recent?limit=20

# Get detailed play info
curl http://localhost:3000/api/analytics/play/1
```

## 📚 Documentation

- **[ANALYTICS.md](ANALYTICS.md)** — Complete API reference & database schema
- **[DEPLOYMENT.md](DEPLOYMENT.md)** — Deploy to remote servers
- **[README.md](README.md)** — Full project overview

## 🔧 Development Tips

### Restart with fresh database:
```bash
rm data/analytics.db
npm start
```

### View database directly:
```bash
sqlite3 data/analytics.db "SELECT * FROM plays;"
sqlite3 data/analytics.db "SELECT name, state, COUNT(*) as count FROM guesses GROUP BY name, state ORDER BY count DESC LIMIT 10;"
```

### Clear all plays:
```bash
sqlite3 data/analytics.db "DELETE FROM plays; DELETE FROM guesses;"
```

### Enable debug logging:
Add this to server.js:
```javascript
app.use((req, res, next) => {
  console.log(`${req.method} ${req.path}`);
  next();
});
```

## 🌍 Deploy to Remote Host

See [DEPLOYMENT.md](DEPLOYMENT.md) for detailed instructions.

Quick version:
```bash
# Local: Build and export image
docker build -t cities-until-failure .
docker save -o cities-until-failure.tar cities-until-failure

# Transfer to remote
scp cities-until-failure.tar user@remote:/tmp/
scp -r data/ user@remote:/app/

# Remote: Load and run
ssh user@remote
cd /app
docker load -i /tmp/cities-until-failure.tar
docker-compose -f docker-compose.client.yml up -d
```

## ❓ Troubleshooting

**Server won't start:**
```bash
# Check if port 3000 is in use
lsof -i :3000
# Kill process using port: kill -9 <PID>
```

**Database errors:**
```bash
# Delete and recreate database
rm data/analytics.db
npm start
```

**Analytics dashboard shows "No data yet":**
```bash
# Verify database has records
sqlite3 data/analytics.db "SELECT COUNT(*) FROM plays;"

# Play a game and try again
```

**Docker volume issues:**
```bash
# Check volumes
docker volume ls | grep cities

# Inspect volume
docker volume inspect cities-until-failure_db-volume
```

## 📝 Next Steps

- Play the game and check the analytics dashboard
- Read [ANALYTICS.md](ANALYTICS.md) for API documentation
- Check [DEPLOYMENT.md](DEPLOYMENT.md) for production setup
- Customize difficulty levels in `public/index.html`
- Add more analytics features from [ANALYTICS_IMPLEMENTATION.md](ANALYTICS_IMPLEMENTATION.md)

---

**Questions?** Check the documentation files or review the code comments in `db.js` and `server.js`.

Enjoy! 🎮
