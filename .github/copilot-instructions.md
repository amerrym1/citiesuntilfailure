# Cities Until Failure - Project Instructions

This is a web-based game for naming US cities under a time constraint. Built with Node.js/Express backend and vanilla JavaScript frontend.

## Project Structure

- `public/` - Frontend files (HTML, CSS, JS)
- `data/` - US cities database (JSON)
- `server.js` - Express server
- `package.json` - Dependencies
- `Dockerfile` & `docker-compose.yml` - Docker configuration

## Development

Run with auto-reload:
```bash
npm run dev
```

Or standard server:
```bash
npm start
```

## Docker

Build and run:
```bash
docker build -t cities-until-failure .
docker run -p 3000:3000 cities-until-failure
```

Or with Docker Compose:
```bash
docker-compose up
```

## Future Enhancements

- Add more cities to database
- Expand to international cities
- Leaderboard system
- Different difficulty modes
- Sound effects
- Mobile app
