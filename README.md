# Cities Until Failure

A web-based game where you name as many US cities as you can before time runs out!

## Game Mechanics

- **Time Limit**: Start with 60 seconds
- **Bonus**: Each valid city adds 5 seconds to the timer
- **Requirements**: Enter cities in the format "City Name, STATE" (e.g., "Austin, TX")
- **No Duplicates**: Can't name the same city twice
- **Scoring**: See your total cities and breakdown by state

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
│   ├── index.html            # Main HTML
│   ├── styles.css            # Styling
│   └── game.js               # Game logic
├── data/
│   └── Gaz_places_national.txt  # US Gazetteer places database (24,000+ places)
├── server.js                 # Express server
├── package.json              # Dependencies
├── Dockerfile                # Docker configuration
└── docker-compose.yml        # Docker Compose configuration
```

## Features

- ✅ Real-time timer with bonus time for each city
- ✅ City validation against database
- ✅ Live list display with population data
- ✅ State code reference guide
- ✅ Results screen with state breakdown
- ✅ Copy results button for social sharing
- ✅ Responsive design
- ✅ Easy to Docker and deploy

## Future Enhancements

- [ ] Expand to include international cities
- [ ] Leaderboard system
- [ ] Different difficulty modes
- [ ] Sound effects and animations
- [ ] Mobile app version
- [ ] Database integration for persistent scores
