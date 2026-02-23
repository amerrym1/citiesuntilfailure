const fs = require('fs');
const path = require('path');

/**
 * Parse the gazetteer file and extract cities
 * Filter for incorporated cities and towns with population data
 */
function parseGazetteerFile() {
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
    const lsad = parts[4].trim(); // Type: 'city', 'town', 'CDP', etc.
    const pop10 = parseInt(parts[6]) || 0;
    
    // Only include incorporated cities and towns with reasonable population
    // LSAD codes: 25 = city, 43 = town, 57 = CDP (Census Designated Place)
    if (['25', '43', '57'].includes(lsad) && pop10 > 0) {
      // Remove type suffix from name (e.g., "Abanda CDP" -> "Abanda")
      const cleanName = name.replace(/\s+(city|town|CDP|borough|village)$/i, '').trim();
      
      // Create unique key to avoid duplicates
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
  
  // Sort by state then name for easier lookup
  cities.sort((a, b) => {
    if (a.state !== b.state) return a.state.localeCompare(b.state);
    return a.name.localeCompare(b.name);
  });
  
  return cities;
}

// Generate and save the parsed data
const cities = parseGazetteerFile();
console.log(`Parsed ${cities.length} cities from gazetteer file`);

// Save to JSON for reference
const outputPath = path.join(__dirname, 'data', 'cities.json');
fs.writeFileSync(outputPath, JSON.stringify(cities, null, 2));
console.log(`Saved to ${outputPath}`);

module.exports = cities;
