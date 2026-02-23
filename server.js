const express = require('express');
const cors = require('cors');
const path = require('path');
const fs = require('fs');

const app = express();
const PORT = process.env.PORT || 3000;

// Load database module
const { insertPlay, getTopPlaces, getTopStates, getRecentPlays, getPlayDetail, getStatisticsSummary } = require('./db');

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// Load cities data from gazetteer file
let citiesData = [];

function loadCitiesFromGazetteer() {
  try {
    const filePath = path.join(__dirname, 'data', 'Gaz_places_national.txt');
    const content = fs.readFileSync(filePath, 'utf-8');
    const lines = content.split('\n');
    
    const cities = [];
    const seen = new Set();
    
    // Skip header line
    for (let i = 1; i < lines.length; i++) {
      const line = lines[i].trim();
      if (!line) continue;
      
      const parts = line.split('\t');
      if (parts.length < 7) continue;
      
      const state = parts[0].trim();
      const name = parts[3].trim();
      const lsad = parts[4].trim();
      const pop10 = parseInt(parts[6]) || 0;

      // Include any place with population > 0. Clean common suffixes so
      // users can type simple names (e.g., "Anchorage", "Juneau").
      if (pop10 > 0) {
        const cleanName = name.replace(/\s+(city and borough|metropolitan government.*|municipality|city|town|CDP|borough|village)$/i, '').trim();
        const key = `${cleanName}|${state}`;

        if (!seen.has(key)) {
          seen.add(key);
          cities.push({
            name: cleanName,
            state: state,
            population: pop10
          });
        }
      }
    }
    
    console.log(`Loaded ${cities.length} cities from gazetteer file`);
    return cities;
  } catch (error) {
    console.error('Error loading gazetteer file:', error);
    return [];
  }
}

citiesData = loadCitiesFromGazetteer();

// Endpoints
app.get('/api/cities', (req, res) => {
  res.json(citiesData);
});

// Search for a city
app.get('/api/cities/search/:query', (req, res) => {
  const query = req.params.query.toLowerCase();
  const results = citiesData.filter(city => 
    city.name.toLowerCase().includes(query) || 
    city.state.toLowerCase().includes(query)
  );
  res.json(results);
});

// Validate a city exists
app.post('/api/validate-city', (req, res) => {
  const { name, state } = req.body;
  const city = citiesData.find(c => 
    c.name.toLowerCase() === name.toLowerCase() && 
    c.state.toUpperCase() === state.toUpperCase()
  );
  
  if (city) {
    res.json({ valid: true, city });
  } else {
    res.json({ valid: false });
  }
});

// Log a completed play/game. The client should POST the summary when the game ends.
// Body expected: { difficulty, durationSeconds, totalGuesses, totalPopulation, guesses: [{name,state,population}] }
app.post('/api/log-play', (req, res) => {
  try {
    const payload = req.body || {};
    const userAgent = req.get('User-Agent') || '';
    const ip = req.ip || req.headers['x-forwarded-for'] || '';

    insertPlay(payload, ip, userAgent);
    res.json({ ok: true });
  } catch (err) {
    console.error('Error in /api/log-play:', err);
    res.status(500).json({ ok: false, error: 'exception' });
  }
});

// Analytics endpoints using SQLite
app.get('/api/analytics/top-places', (req, res) => {
  try {
    const limit = parseInt(req.query.limit, 10) || 100;
    const topPlaces = getTopPlaces(limit);
    res.json({ topPlaces });
  } catch (err) {
    console.error('Error in /api/analytics/top-places:', err);
    res.status(500).json({ error: 'query_failed' });
  }
});

app.get('/api/analytics/top-states', (req, res) => {
  try {
    const limit = parseInt(req.query.limit, 10) || 50;
    const topStates = getTopStates(limit);
    res.json({ topStates });
  } catch (err) {
    console.error('Error in /api/analytics/top-states:', err);
    res.status(500).json({ error: 'query_failed' });
  }
});

app.get('/api/analytics/recent', (req, res) => {
  try {
    const limit = parseInt(req.query.limit, 10) || 100;
    const plays = getRecentPlays(limit);
    res.json({ plays });
  } catch (err) {
    console.error('Error in /api/analytics/recent:', err);
    res.status(500).json({ error: 'query_failed' });
  }
});

app.get('/api/analytics/play/:id', (req, res) => {
  try {
    const play = getPlayDetail(req.params.id);
    if (!play) return res.status(404).json({ error: 'not_found' });
    res.json(play);
  } catch (err) {
    console.error('Error in /api/analytics/play/:id:', err);
    res.status(500).json({ error: 'query_failed' });
  }
});

app.get('/api/analytics/summary', (req, res) => {
  try {
    const summary = getStatisticsSummary();
    res.json(summary);
  } catch (err) {
    console.error('Error in /api/analytics/summary:', err);
    res.status(500).json({ error: 'query_failed' });
  }
});

// Serve static OG image
app.get('/og-image.png', (req, res) => {
  // For now, just return a placeholder. In production, you can generate this dynamically
  // or serve a pre-made image from the public folder
  res.redirect('/og-image-static.png');
});

// Root route to update og:url dynamically based on request host
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});
// Start the server
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});