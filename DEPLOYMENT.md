# Deployment Guide

## Quick Start on a Separate System

### Prerequisites
- Docker & Docker Compose installed
- Port 3000 available (or change in docker-compose.yml)

### Deployment Methods

#### Method 1: From Source (Easiest)
```bash
# Clone the repository
git clone <your-repo-url>
cd citiesuntilfailure

# Start the application
docker-compose up -d

# Check status
docker-compose ps

# View logs
docker-compose logs -f
```

#### Method 2: Using Docker Hub
```bash
# Pull the prebuilt image
docker pull your-username/cities-until-failure

# Run directly
docker run -d \
  -p 3000:3000 \
  --name cities-game \
  --restart unless-stopped \
  your-username/cities-until-failure

# Access at http://localhost:3000
```

#### Method 3: Pre-built Image File (Recommended for scp transfer)
```bash
# Step 1: On your local machine - Build and export the image
cd citiesuntilfailure
docker build -t cities-until-failure .
docker save -o cities-until-failure.tar cities-until-failure

# Step 2: Transfer image AND data directory to remote system
scp cities-until-failure.tar user@remote-host:/tmp/
scp -r data/ user@remote-host:/path/to/deployment/

# Step 3: On remote system - Load and run
ssh user@remote-host
cd /path/to/deployment
docker load -i /tmp/cities-until-failure.tar

# Option A: Using docker-compose.client.yml (recommended)
docker-compose -f docker-compose.client.yml up -d

# Option B: Direct docker run
docker run -d -p 3000:3000 --name cities-game -v $(pwd)/data:/app/data cities-until-failure
```

**⚠️ IMPORTANT:** Always transfer the `data/` directory! This contains the gazetteer database (`Gaz_places_national.txt`). Without it, all city lookups will fail with "not found in database".

---

## Advanced Deployment

### Environment Variables
Create `.env` file:
```bash
NODE_ENV=production
PORT=3000
```

Then use in compose:
```yaml
env_file:
  - .env
```

### Data Persistence
The gazetteer data and analytics database are stored in `./data` and persist via:
```yaml
volumes:
  - ./data:/app/data
  - db-volume:/app/data/db
```

The `db-volume` named Docker volume ensures that the SQLite analytics database (`data/analytics.db`) persists across container restarts.

### Reverse Proxy (Nginx)
```nginx
upstream cities {
  server localhost:3000;
}

server {
  listen 80;
  server_name yourdomain.com;

  location / {
    proxy_pass http://cities;
    proxy_http_version 1.1;
    proxy_set_header Upgrade $http_upgrade;
    proxy_set_header Connection 'upgrade';
    proxy_set_header Host $host;
    proxy_cache_bypass $http_upgrade;
  }
}
```

### SSL/TLS with Let's Encrypt
Use a container with certbot or let your reverse proxy handle it.

### Health Checks
```bash
# Check if app is running
curl http://localhost:3000/

# Check via Docker
docker ps
```

### Monitoring & Logs
```bash
# View real-time logs
docker-compose logs -f

# View specific service logs
docker-compose logs app

# Check container stats
docker stats cities-until-failure
```

---

## Cloud Deployment Options

### Heroku
```bash
heroku login
heroku create cities-until-failure
git push heroku main
```

### AWS (ECS/Fargate)
1. Push to AWS ECR
2. Create ECS service
3. Configure load balancer

### DigitalOcean App Platform
1. Connect GitHub repo
2. Deploy directly (auto-builds Docker image)

### Render.com
1. Connect GitHub
2. Select Docker as runtime
3. Deploy automatically

---

## Troubleshooting

### "Not found in database" Error
This means the gazetteer data file is missing. Check:

```bash
# Verify the data file exists on the remote host
ls -la data/Gaz_places_national.txt

# Check container logs
docker logs cities-until-failure

# Should see: "Loaded 24113 cities from gazetteer file"
```

**Fix:** Transfer the `data/` directory with the image:
```bash
scp -r data/ user@remote-host:/path/to/deployment/
docker-compose -f docker-compose.client.yml down
docker-compose -f docker-compose.client.yml up -d
```

### Container Won't Start
```bash
# Change port in docker-compose.yml
ports:
  - "8080:3000"  # Access via 8080 instead
```

### Container Won't Start
```bash
# Check logs
docker-compose logs app

# Rebuild without cache
docker-compose build --no-cache
docker-compose up
```

### Data Not Persisting
Ensure volumes are properly mounted:
```bash
docker inspect <container-id>  # Check Mounts section
```

### Update to Latest Version
```bash
# Pull latest from repo
git pull origin main

# Rebuild and restart
docker-compose up --build -d
```

---

## Backing Up & Restoring

### Backup Data
```bash
cp -r ./data ./data-backup
# Or tar it
tar -czf cities-data-backup.tar.gz ./data
```

### Restore Data
```bash
tar -xzf cities-data-backup.tar.gz
docker-compose down && docker-compose up -d
```
---

## Analytics Dashboard

A public analytics dashboard is available at `/analytics.html`. No authentication is required — anyone can view:
- **Summary Stats:** Total games, places named, average per game, breakdown by difficulty
- **Top Places:** Most frequently named cities/places (with population data)
- **Top States:** States with the most named places
- **Recent Games:** List of recent plays with difficulty, guesses, and duration

### Data Storage
All play data is stored in a SQLite database at `data/analytics.db`:
```sql
-- plays table: Records each game
CREATE TABLE plays (
  id INTEGER PRIMARY KEY,
  ts TEXT NOT NULL,
  ip TEXT,
  user_agent TEXT,
  difficulty TEXT,
  duration_seconds INTEGER,
  total_guesses INTEGER,
  total_population INTEGER,
  created_at DATETIME
);

-- guesses table: Individual places named in each game
CREATE TABLE guesses (
  id INTEGER PRIMARY KEY,
  play_id INTEGER,
  name TEXT,
  state TEXT,
  population INTEGER
);
```

### API Endpoints
- `GET /api/analytics/summary` — Overall stats
- `GET /api/analytics/top-places?limit=100` — Most named places
- `GET /api/analytics/top-states?limit=50` — Most named states
- `GET /api/analytics/recent?limit=100` — Recent games
- `GET /api/analytics/play/:id` — Details for a specific play

### Docker Volume for Analytics
The analytics database persists in a Docker named volume (`db-volume`) to ensure data survives container restarts:
```yaml
volumes:
  db-volume:
    driver: local
```

To access the database from your host:
```bash
docker run -it --rm -v cities-until-failure_db-volume:/data alpine cat /data/analytics.db > analytics.db
```