# Cities Until Failure

A web-based game where you name as many US cities as you can before time runs out! Includes a public analytics dashboard to track gameplay statistics.

## Features

- **Game Play:** Name US places under time pressure (60 seconds, bonus seconds per place)
- **Difficulty Levels:** Easy (12s bonus), Medium (8s bonus, default), Hard (4s bonus)
- **Data Source:** 29,000+ US cities from the official US Gazetteer database
- **Results Export:** Copy full results or top-10 states to clipboard
- **Population Tracking:** See total population of named places vs. dataset percentage
- **Public Analytics Dashboard:** View aggregate stats, top places, top states, recent plays
- **SQLite Persistence:** All gameplay data stored in persistent database
- **Docker Ready:** Deploy locally or to remote hosts with Docker Compose

## Game Mechanics

- **Time Limit**: Start with 60 seconds
- **Bonus**: Each valid city adds bonus seconds (depends on difficulty)
- **Format**: Enter cities as "City Name, STATE" (e.g., "Austin, TX")
- **No Duplicates**: Can't name the same city twice in one game
- **Scoring**: Final tally shows number of places, total population, and state breakdown

## Analytics

### Public Dashboard
Visit `/analytics.html` to see:
- Overall statistics (total games, places named, average per game)
- Most frequently named places with population counts
- States with the most named places
- Recent gameplay history with difficulty and duration

### API Endpoints
- `GET /api/analytics/summary` — Overall statistics
- `GET /api/analytics/top-places?limit=N` — Top N places
- `GET /api/analytics/top-states?limit=N` — Top N states
- `GET /api/analytics/recent?limit=N` — Recent games
- `GET /api/analytics/play/:id` — Details for one game

See [ANALYTICS.md](ANALYTICS.md) for full documentation.

## Getting Started

### Prerequisites

- Node.js 18+
- npm

### Installation

```bash
npm install
```

### Development

Run with auto-reload on file changes:

```bash
npm run dev
```

The app will be available at `http://localhost:3000`

### Production

```bash
npm start
```

## Docker

### Build and Run

```bash
docker build -t cities-until-failure .
docker run -p 3000:3000 cities-until-failure
```

### Using Docker Compose

```bash
docker-compose up
```

The app will be available at `http://localhost:3000`

## Project Structure

```
├── public/                    # Frontend files
│   ├── index.html            # Main HTML with difficulty selector & controls
│   ├── analytics.html        # Public analytics dashboard
│   ├── styles.css            # Styling
│   └── game.js               # Game logic & client-side logging
├── data/
│   ├── Gaz_places_national.txt  # US Gazetteer places database (29,000+ places)
│   ├── logs/                    # (Legacy) NDJSON logs directory
│   └── db/                      # SQLite database directory
│       └── analytics.db         # Analytics database (auto-created)
├── server.js                 # Express server & API endpoints
├── db.js                     # SQLite database module
├── package.json              # Dependencies
├── Dockerfile                # Docker configuration
├── docker-compose.yml        # Docker Compose (local development)
├── docker-compose.client.yml # Docker Compose (remote deployment)
├── DEPLOYMENT.md             # Deployment instructions
├── ANALYTICS.md              # Analytics API documentation
└── README.md                 # This file
```

## Features

- ✅ Real-time timer with bonus time for each city
- ✅ City validation against database
- ✅ Live list display with population data
- ✅ State code reference guide
- ✅ Results screen with state breakdown
- ✅ Copy results button for social sharing- ✅ **Discord/Twitter embeds** with Open Graph meta tags- ✅ Responsive design
- ✅ Easy to Docker and deploy

## Future Enhancements

- [ ] Expand to include international cities
- [ ] Leaderboard system
- [ ] Different difficulty modes
- [ ] Sound effects and animations
- [ ] Mobile app version
- [ ] Database integration for persistent scores

## Social Media Embeds

When people share your link on Discord, Twitter, or Facebook, they'll see a rich preview with the game title, description, and custom image. The embed is automatically generated using Open Graph meta tags.

**To customize for your deployment:**
1. Update the `og:image` URL in `public/index.html` to match your domain
2. (Optional) Regenerate `og-image-static.png` by editing `generate-og-image.js` and running `node generate-og-image.js`
