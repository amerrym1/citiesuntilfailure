const Database = require('better-sqlite3');
const path = require('path');
const fs = require('fs');

// Ensure data directory exists
const dataDir = path.join(__dirname, 'data');
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}

const dbPath = path.join(dataDir, 'analytics.db');
const db = new Database(dbPath);

// Enable foreign keys
db.pragma('foreign_keys = ON');

// Initialize schema
function initializeSchema() {
  db.exec(`
    CREATE TABLE IF NOT EXISTS plays (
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

    CREATE TABLE IF NOT EXISTS guesses (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      play_id INTEGER NOT NULL,
      name TEXT NOT NULL,
      state TEXT NOT NULL,
      population INTEGER,
      FOREIGN KEY (play_id) REFERENCES plays(id) ON DELETE CASCADE
    );

    CREATE INDEX IF NOT EXISTS idx_plays_ts ON plays(ts);
    CREATE INDEX IF NOT EXISTS idx_plays_difficulty ON plays(difficulty);
    CREATE INDEX IF NOT EXISTS idx_guesses_play_id ON guesses(play_id);
    CREATE INDEX IF NOT EXISTS idx_guesses_name_state ON guesses(name, state);
  `);

  console.log('✓ Database schema initialized at', dbPath);
}

initializeSchema();

// Insert a play record
function insertPlay(payload, ip, userAgent) {
  const stmt = db.prepare(`
    INSERT INTO plays (ts, ip, user_agent, difficulty, duration_seconds, total_guesses, total_population)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `);

  const info = stmt.run(
    payload.ts || new Date().toISOString(),
    ip,
    userAgent,
    payload.difficulty,
    payload.durationSeconds,
    payload.totalGuesses,
    payload.totalPopulation
  );

  const playId = info.lastInsertRowid;

  // Insert guesses
  if (payload.guesses && payload.guesses.length > 0) {
    const guessStmt = db.prepare(`
      INSERT INTO guesses (play_id, name, state, population)
      VALUES (?, ?, ?, ?)
    `);

    for (const guess of payload.guesses) {
      guessStmt.run(playId, guess.name, guess.state, guess.population);
    }
  }

  return playId;
}

// Get top places by frequency
function getTopPlaces(limit = 100) {
  const stmt = db.prepare(`
    SELECT name, state, COUNT(*) as count, SUM(population) as total_population
    FROM guesses
    GROUP BY name, state
    ORDER BY count DESC
    LIMIT ?
  `);

  return stmt.all(limit);
}

// Get top states by frequency
function getTopStates(limit = 50) {
  const stmt = db.prepare(`
    SELECT state, COUNT(*) as count, SUM(population) as total_population
    FROM guesses
    GROUP BY state
    ORDER BY count DESC
    LIMIT ?
  `);

  return stmt.all(limit);
}

// Get recent plays
function getRecentPlays(limit = 100) {
  const stmt = db.prepare(`
    SELECT id, ts, difficulty, duration_seconds, total_guesses, total_population, created_at
    FROM plays
    ORDER BY ts DESC
    LIMIT ?
  `);

  return stmt.all(limit);
}

// Get detailed play with guesses
function getPlayDetail(playId) {
  const playStmt = db.prepare(`
    SELECT id, ts, difficulty, duration_seconds, total_guesses, total_population, created_at
    FROM plays
    WHERE id = ?
  `);

  const play = playStmt.get(playId);
  if (!play) return null;

  const guessStmt = db.prepare(`
    SELECT name, state, population
    FROM guesses
    WHERE play_id = ?
  `);

  play.guesses = guessStmt.all(playId);
  return play;
}

// Get statistics summary
function getStatisticsSummary() {
  const totalPlaysStmt = db.prepare('SELECT COUNT(*) as count FROM plays');
  const totalPlays = totalPlaysStmt.get().count;

  const totalGuessesStmt = db.prepare('SELECT COUNT(*) as count FROM guesses');
  const totalGuesses = totalGuessesStmt.get().count;

  const avgGuessesStmt = db.prepare('SELECT AVG(total_guesses) as avg FROM plays');
  const avgGuesses = avgGuessesStmt.get().avg || 0;

  const difficultyStmt = db.prepare(`
    SELECT difficulty, COUNT(*) as count
    FROM plays
    GROUP BY difficulty
  `);
  const byDifficulty = difficultyStmt.all();

  return {
    totalPlays,
    totalGuesses,
    avgGuesses: Math.round(avgGuesses * 100) / 100,
    byDifficulty
  };
}

module.exports = {
  db,
  insertPlay,
  getTopPlaces,
  getTopStates,
  getRecentPlays,
  getPlayDetail,
  getStatisticsSummary
};
