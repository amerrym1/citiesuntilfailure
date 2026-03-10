// HTML escape function
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}
const STATE_CODES = {
    'AL': 'Alabama', 'AK': 'Alaska', 'AZ': 'Arizona', 'AR': 'Arkansas',
    'CA': 'California', 'CO': 'Colorado', 'CT': 'Connecticut', 'DE': 'Delaware',
    'FL': 'Florida', 'GA': 'Georgia', 'HI': 'Hawaii', 'ID': 'Idaho',
    'IL': 'Illinois', 'IN': 'Indiana', 'IA': 'Iowa', 'KS': 'Kansas',
    'KY': 'Kentucky', 'LA': 'Louisiana', 'ME': 'Maine', 'MD': 'Maryland',
    'MA': 'Massachusetts', 'MI': 'Michigan', 'MN': 'Minnesota', 'MS': 'Mississippi',
    'MO': 'Missouri', 'MT': 'Montana', 'NE': 'Nebraska', 'NV': 'Nevada',
    'NH': 'New Hampshire', 'NJ': 'New Jersey', 'NM': 'New Mexico', 'NY': 'New York',
    'NC': 'North Carolina', 'ND': 'North Dakota', 'OH': 'Ohio', 'OK': 'Oklahoma',
    'OR': 'Oregon', 'PA': 'Pennsylvania', 'RI': 'Rhode Island', 'SC': 'South Carolina',
    'SD': 'South Dakota', 'TN': 'Tennessee', 'TX': 'Texas', 'UT': 'Utah',
    'VT': 'Vermont', 'VA': 'Virginia', 'WA': 'Washington', 'WV': 'West Virginia',
    'WI': 'Wisconsin', 'WY': 'Wyoming', 'DC': 'District of Columbia'
};

let gameState = {
    isRunning: false,
    timeRemaining: 60,
    initialTime: 60,
    difficulty: 'medium',
    bonusSeconds: 8,
    citiesNamed: [],
    allCities: [],
    timerInterval: null
};

// Initialize the game
document.addEventListener('DOMContentLoaded', async () => {
    console.log('DOMContentLoaded fired');
    initializeStateReference();
    await loadCitiesData();
    console.log('setupEventListeners about to run');
    setupEventListeners();
    console.log('setupEventListeners completed');
});

// Load all available cities from the server
async function loadCitiesData() {
    try {
        const response = await fetch('/api/cities');
        gameState.allCities = await response.json();
        // compute total population across dataset for percentage calculations
        gameState.totalPopulationAll = gameState.allCities.reduce((s, c) => s + (c.population || 0), 0);
    } catch (error) {
        console.error('Error loading cities:', error);
    }
}

// Initialize the state reference grid
function initializeStateReference() {
    const stateGrid = document.getElementById('stateGrid');
    stateGrid.innerHTML = '';
    
    Object.entries(STATE_CODES).forEach(([code, name]) => {
        const stateCodeDiv = document.createElement('div');
        stateCodeDiv.className = 'state-code';
        stateCodeDiv.title = name;
        stateCodeDiv.textContent = code;
        stateGrid.appendChild(stateCodeDiv);
    });
}

// Setup event listeners
function setupEventListeners() {
    const submitBtn = document.getElementById('submitBtn');
    const cityInput = document.getElementById('cityInput');
    const playAgainBtn = document.getElementById('playAgainBtn');
    const copyResultsBtn = document.getElementById('copyResultsBtn');
    const howToPlayBtn = document.getElementById('howToPlayBtn');
    const stateRefBtn = document.getElementById('stateRefBtn');
    const giveUpBtn = document.getElementById('giveUpBtn');
    const difficultyBtns = document.querySelectorAll('.difficulty-btn');

    // Difficulty selection
    difficultyBtns.forEach(btn => {
        btn.addEventListener('click', (e) => {
            if (!gameState.isRunning) {
                difficultyBtns.forEach(b => b.classList.remove('active'));
                e.target.classList.add('active');
                gameState.difficulty = e.target.dataset.difficulty;
                const bonus = parseInt(e.target.dataset.bonus);
                if (gameState.difficulty.startsWith('fixed')) {
                    gameState.initialTime = bonus;
                    gameState.bonusSeconds = bonus;
                } else {
                    gameState.initialTime = 60;
                    gameState.bonusSeconds = bonus;
                }
            }
        });
    });

    // Control buttons for dropdowns
    if (howToPlayBtn) howToPlayBtn.addEventListener('click', toggleHowToPlay);
    if (stateRefBtn) stateRefBtn.addEventListener('click', toggleStateReference);

    // Submit on button click
    if (submitBtn) {
        submitBtn.addEventListener('click', () => {
            if (!gameState.isRunning) startGame();
            handleCitySubmit();
        });
    }

    // Give up button (if it exists)
    if (giveUpBtn) {
        giveUpBtn.addEventListener('click', endGame);
    }

    // Submit on Enter key
    if (cityInput) {
        cityInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                if (!gameState.isRunning) startGame();
                handleCitySubmit();
            }
        });
    }

    if (playAgainBtn) playAgainBtn.addEventListener('click', resetGame);
    if (copyResultsBtn) copyResultsBtn.addEventListener('click', copyResults);
    const copyTopBtn = document.getElementById('copyTop10Btn');
    if (copyTopBtn) copyTopBtn.addEventListener('click', () => copyTopStates(10));
}

// Toggle How to Play dropdown
function toggleHowToPlay() {
    const dropdown = document.getElementById('howToPlayDropdown');
    const stateRefDropdown = document.getElementById('stateRefDropdown');
    dropdown.classList.toggle('hidden');
    if (!stateRefDropdown.classList.contains('hidden')) {
        stateRefDropdown.classList.add('hidden');
    }
}

// Toggle State Reference dropdown
function toggleStateReference() {
    const dropdown = document.getElementById('stateRefDropdown');
    const howToPlayDropdown = document.getElementById('howToPlayDropdown');
    dropdown.classList.toggle('hidden');
    if (!howToPlayDropdown.classList.contains('hidden')) {
        howToPlayDropdown.classList.add('hidden');
    }
}

// Close dropdowns when clicking elsewhere
document.addEventListener('click', (e) => {
    const howToPlayBtn = document.getElementById('howToPlayBtn');
    const stateRefBtn = document.getElementById('stateRefBtn');
    const howToPlayDropdown = document.getElementById('howToPlayDropdown');
    const stateRefDropdown = document.getElementById('stateRefDropdown');

    if (howToPlayDropdown && stateRefDropdown && howToPlayBtn && stateRefBtn) {
        if (!e.target.closest('.how-to-play') && !e.target.closest('.state-reference-dropdown') && 
            !howToPlayBtn.contains(e.target) && !stateRefBtn.contains(e.target)) {
            howToPlayDropdown.classList.add('hidden');
            stateRefDropdown.classList.add('hidden');
        }
    }
});

// Start the game
function startGame() {
    gameState.isRunning = true;
    gameState.timeRemaining = gameState.initialTime;
    gameState.startTime = Date.now();
    document.getElementById('submitBtn').disabled = false;
    document.getElementById('giveUpBtn').classList.remove('hidden');
    document.getElementById('cityInput').focus();
    
    // Disable difficulty selection during game
    document.querySelectorAll('.difficulty-btn').forEach(btn => {
        btn.disabled = true;
    });

    gameState.timerInterval = setInterval(updateTimer, 1000);
}

// Update timer
function updateTimer() {
    gameState.timeRemaining--;
    document.getElementById('timer').textContent = gameState.timeRemaining;

    if (gameState.timeRemaining <= 0) {
        endGame();
    }
}

// Handle city submission
async function handleCitySubmit() {
    const input = document.getElementById('cityInput').value.trim();
    const errorMessage = document.querySelector('.error-message');

    if (!input) {
        showError('Please enter a place name');
        return;
    }

    const parts = input.split(',').map(part => part.trim());
    if (parts.length !== 2) {
        showError('Format: Place Name, State Code (e.g., Austin, TX)');
        return;
    }

    const cityName = parts[0];
    const stateCode = parts[1].toUpperCase();

    // Validate state code
    if (!STATE_CODES[stateCode]) {
        showError('Invalid state code');
        return;
    }

    // Try to find a matching city in the database.
    const inputNorm = cityName.toLowerCase();

    // First collect candidates in the target state
    const candidates = gameState.allCities.filter(c => c.state === stateCode);

    // Try exact, then startsWith, then includes
    let city = candidates.find(c => c.name.toLowerCase() === inputNorm);
    if (!city) city = candidates.find(c => c.name.toLowerCase().startsWith(inputNorm));
    if (!city) city = candidates.find(c => c.name.toLowerCase().includes(inputNorm));
    if (!city) city = candidates.find(c => inputNorm.startsWith(c.name.toLowerCase()));

    if (!city) {
        showError('Place not found in database');
        return;
    }

    // Check if already named (compare to stored name)
    if (gameState.citiesNamed.some(c => c.name === city.name && c.state === city.state)) {
        showError('You already named this place!');
        return;
    }

    // Add city to the list
    gameState.citiesNamed.unshift(city); // Add to beginning for most recent at top
    displayCitiesList();
    document.getElementById('cityInput').value = '';

    // Add bonus seconds based on difficulty
    if (gameState.difficulty.startsWith('fixed')) {
        gameState.timeRemaining = gameState.bonusSeconds;
    } else {
        gameState.timeRemaining += gameState.bonusSeconds;
    }
    document.getElementById('timer').textContent = gameState.timeRemaining;

    // Update count
    document.getElementById('citiesCount').textContent = gameState.citiesNamed.length;

    clearError();
}

// Display the cities list (simple format, most recent at top)
function displayCitiesList() {
    const list = document.getElementById('citiesList');
    list.innerHTML = '';

    gameState.citiesNamed.forEach(city => {
        const li = document.createElement('li');
        li.className = 'city-item';
        li.innerHTML = `
            <span class="city-name">${escapeHtml(city.name)}, ${escapeHtml(city.state)}</span>
            <span class="city-population">${formatPopulation(city.population)}</span>
        `;
        list.appendChild(li);
    });
}

// Format population with commas
function formatPopulation(population) {
    return population.toLocaleString();
}

// Show error message
function showError(message) {
    let errorMessage = document.querySelector('.error-message');
    if (!errorMessage) {
        errorMessage = document.createElement('p');
        errorMessage.className = 'error-message';
        document.querySelector('.input-section').appendChild(errorMessage);
    }
    errorMessage.textContent = message;
    errorMessage.classList.add('show');
}

// Clear error message
function clearError() {
    const errorMessage = document.querySelector('.error-message');
    if (errorMessage) {
        errorMessage.classList.remove('show');
    }
}

// End the game
function endGame() {
    clearInterval(gameState.timerInterval);
    gameState.isRunning = false;
    document.getElementById('submitBtn').disabled = true;
    document.getElementById('cityInput').disabled = true;

    displayResults();
}

// Display results
function displayResults() {
    document.getElementById('gameSection').style.display = 'none';
    document.getElementById('resultsSection').classList.remove('hidden');

    // Display total cities
    document.getElementById('totalCities').textContent = gameState.citiesNamed.length;

    // Display total named population and percentage of dataset
    const totalNamedPop = gameState.citiesNamed.reduce((s, c) => s + (c.population || 0), 0);
    document.getElementById('totalPopulation').textContent = totalNamedPop.toLocaleString();
    const percent = gameState.totalPopulationAll ? (100 * totalNamedPop / gameState.totalPopulationAll) : 0;
    document.getElementById('populationPercent').textContent = `${percent.toFixed(2)}%`;

    // Display difficulty
    const difficultyText = gameState.difficulty.charAt(0).toUpperCase() + gameState.difficulty.slice(1);
    document.getElementById('resultsDifficulty').textContent = difficultyText;

    // Display state breakdown
    const stateBreakdown = countByState();
    const breakdownContainer = document.getElementById('stateBreakdown');
    breakdownContainer.innerHTML = '';

    Object.entries(stateBreakdown)
        .sort((a, b) => b[1] - a[1])
        .forEach(([state, count]) => {
            const div = document.createElement('div');
            div.className = 'state-count';
            div.innerHTML = `
                <div class="state">${escapeHtml(state)}</div>
                <div class="count">${count}</div>
            `;
            breakdownContainer.appendChild(div);
        });

        // Fire-and-forget: send summary to server for analytics/logging
        (async () => {
            try {
                const totalNamedPop = gameState.citiesNamed.reduce((s, c) => s + (c.population || 0), 0);
                const durationSeconds = gameState.startTime ? Math.round((Date.now() - gameState.startTime) / 1000) : null;
                const payload = {
                    difficulty: gameState.difficulty,
                    durationSeconds,
                    totalGuesses: gameState.citiesNamed.length,
                    totalPopulation: totalNamedPop,
                    guesses: gameState.citiesNamed.map(c => ({ name: c.name, state: c.state, population: c.population }))
                };

                await fetch('/api/log-play', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(payload)
                });
            } catch (err) {
                // Don't surface logging errors to the user
                console.debug('Logging failed:', err);
            }
        })();
}

// Count cities by state
function countByState() {
    const counts = {};
    gameState.citiesNamed.forEach(city => {
        counts[city.state] = (counts[city.state] || 0) + 1;
    });
    return counts;
}

// Copy results to clipboard
function copyResults() {
    const stateBreakdown = countByState();
    const baseUrl = window.location.href.split('?')[0];
    const difficultyText = gameState.difficulty.charAt(0).toUpperCase() + gameState.difficulty.slice(1);

    let results = `🏙️ Name Places Until Failure\n`;
    results += `${baseUrl}\n\n`;
    results += `Difficulty: ${difficultyText}\n`;
    results += `I named ${gameState.citiesNamed.length} places!\n\n`;
    results += `State Breakdown:\n`;

    Object.entries(stateBreakdown)
        .sort((a, b) => b[1] - a[1])
        .forEach(([state, count]) => {
            results += `${state} - ${count}\n`;
        });

    // Try modern clipboard API, fallback to execCommand for older/Safari
    async function writeClipboard(text) {
        if (navigator.clipboard && navigator.clipboard.writeText) {
            try {
                await navigator.clipboard.writeText(text);
                return true;
            } catch (err) {
                // fallthrough to fallback
            }
        }

        // Fallback: textarea + execCommand
        try {
            const textarea = document.createElement('textarea');
            textarea.value = text;
            // Move element out of viewport
            textarea.style.position = 'fixed';
            textarea.style.left = '-9999px';
            document.body.appendChild(textarea);
            textarea.select();
            const successful = document.execCommand('copy');
            document.body.removeChild(textarea);
            return successful;
        } catch (err) {
            return false;
        }
    }

    writeClipboard(results).then(success => {
        const copyBtn = document.getElementById('copyResultsBtn');
        const originalText = copyBtn.textContent;
        if (success) {
            copyBtn.textContent = '✓ Copied!';
        } else {
            copyBtn.textContent = 'Copy Failed';
        }
        setTimeout(() => {
            copyBtn.textContent = originalText;
        }, 2000);
    });
}

// Copy top N states (default 10)
function copyTopStates(n = 10) {
    const stateBreakdown = countByState();
    const baseUrl = window.location.href.split('?')[0];
    const difficultyText = gameState.difficulty.charAt(0).toUpperCase() + gameState.difficulty.slice(1);

    let results = `🏙️ Name Places Until Failure\n`;
    results += `${baseUrl}\n\n`;
    results += `Difficulty: ${difficultyText}\n`;
    results += `I named ${gameState.citiesNamed.length} places (pop: ${gameState.citiesNamed.reduce((s,c)=>s+(c.population||0),0).toLocaleString()}).\n\n`;
    results += `Top ${n} States:\n`;

    Object.entries(stateBreakdown)
        .sort((a, b) => b[1] - a[1])
        .slice(0, n)
        .forEach(([state, count]) => {
            results += `${state} - ${count}\n`;
        });

    writeClipboard(results).then(success => {
        const copyBtn = document.getElementById('copyTop10Btn');
        const originalText = copyBtn.textContent;
        if (success) {
            copyBtn.textContent = '✓ Copied!';
        } else {
            copyBtn.textContent = 'Copy Failed';
        }
        setTimeout(() => {
            copyBtn.textContent = originalText;
        }, 2000);
    });
}

// Generic writeClipboard function with fallback
async function writeClipboard(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
        try {
            await navigator.clipboard.writeText(text);
            return true;
        } catch (err) {
            // fallthrough to fallback
        }
    }

    try {
        const textarea = document.createElement('textarea');
        textarea.value = text;
        textarea.style.position = 'fixed';
        textarea.style.left = '-9999px';
        document.body.appendChild(textarea);
        textarea.select();
        const successful = document.execCommand('copy');
        document.body.removeChild(textarea);
        return successful;
    } catch (err) {
        return false;
    }
}

// Reset game
function resetGame() {
    gameState = {
        isRunning: false,
        timeRemaining: 60,
        initialTime: 60,
        difficulty: 'medium',
        bonusSeconds: 8,
        citiesNamed: [],
        allCities: gameState.allCities,
        timerInterval: null
    };

    document.getElementById('gameSection').style.display = 'block';
    document.getElementById('resultsSection').classList.add('hidden');
    document.getElementById('timer').textContent = '60';
    document.getElementById('citiesList').innerHTML = '';
    document.getElementById('citiesCount').textContent = '0';
    document.getElementById('cityInput').value = '';
    document.getElementById('cityInput').disabled = false;
    document.getElementById('submitBtn').disabled = false;
    document.getElementById('giveUpBtn').classList.add('hidden');
}
