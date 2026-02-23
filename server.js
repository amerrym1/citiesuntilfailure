const express = require('express');
const cors = require('cors');
const path = require('path');
const fs = require('fs');

const app = express();
const PORT = process.env.PORT || 3000;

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
