// Game state
const gameState = {
    players: [],
    currentPlayerIndex: 0,
    currentRound: 1,
    totalRounds: 3,
    tiles: [],
    selectedTiles: [],
    diceRoll: 0,
    gameOver: false,
    diceRolled: false
};

// DOM Elements
const setupScreen = document.getElementById('setup-screen');
const gameScreen = document.getElementById('game-screen');
const gameOverScreen = document.getElementById('game-over');
const playerInfo = document.getElementById('player-info');
const tilesGrid = document.getElementById('tiles-grid');
const setupContainer = document.querySelector('.setup-container');
const diceContainer = document.getElementById('dice-container');
const messageElement = document.getElementById('message');
const rollButton = document.getElementById('roll-button');
const submitButton = document.getElementById('submit-button');
const endTurnButton = document.getElementById('end-turn-button');
const playAgainButton = document.getElementById('play-again');
const finalMessage = document.getElementById('final-message');
const leaderboardList = document.getElementById('leaderboard-list');
const playerCountInput = document.getElementById('player-count');
const playerNamesContainer = document.getElementById('player-names');
const startGameButton = document.getElementById('start-game');
const roundsInput = document.getElementById('rounds');

// Initialize the game
function initGame() {
    // Set up event listeners
    rollButton.addEventListener('click', rollDice);
    submitButton.addEventListener('click', submitMove);
    playAgainButton.addEventListener('click', resetGame);
    startGameButton.addEventListener('click', startGame);
    playerCountInput.addEventListener('change', updatePlayerInputs);
    
    // Initialize player name inputs
    updatePlayerInputs();
}

// Update player name inputs based on player count
function updatePlayerInputs() {
    const playerCount = parseInt(playerCountInput.value);
    playerNamesContainer.innerHTML = '';
    
    for (let i = 1; i <= playerCount; i++) {
        const div = document.createElement('div');
        div.className = 'form-group';
        div.innerHTML = `
            <label for="player${i}">Player ${i} Name:</label>
            <input type="text" id="player${i}" class="form-control" value="Player ${i}">
        `;
        playerNamesContainer.appendChild(div);
    }
}

// Start the game with the selected number of players
function startGame() {
    const playerCount = parseInt(playerCountInput.value);
    gameState.totalRounds = parseInt(roundsInput.value);
    
    // Initialize players
    gameState.players = [];
    for (let i = 1; i <= playerCount; i++) {
        const playerName = document.getElementById(`player${i}`).value.trim() || `Player ${i}`;
        gameState.players.push({
            name: playerName,
            score: 0,
            roundScores: Array(gameState.totalRounds).fill(0)
        });
    }
    
    // Hide setup screen and show game screen
    setupContainer.style.display = 'none';
    gameScreen.style.display = 'block';
    
    // Start the first round
    startRound();
}

// Start a new round
function startRound() {
    // Reset game state for new round
    resetTiles();
    
    gameState.selectedTiles = [];
    gameState.diceRoll = 0;
    gameState.diceRolled = false;
    gameState.currentPlayerIndex = 0;
    
    updateUI();
    updateMessage(`Round ${gameState.currentRound} of ${gameState.totalRounds} - ${gameState.players[0].name}'s turn`);
}

// Reset all tiles to open state
function resetTiles() {
    gameState.tiles = Array(12).fill().map((_, i) => ({
        value: i + 1,
        closed: false
    }));
}

// Update the UI based on the current game state
function updateUI() {
    updatePlayerInfo();
    updateTiles();
    updateDice();
    updateButtons();
}

// Update player information display
function updatePlayerInfo() {
    playerInfo.innerHTML = '';
    
    // Add player info
    gameState.players.forEach((player, index) => {
        const playerElement = document.createElement('div');
        playerElement.className = `player ${index === gameState.currentPlayerIndex ? 'active' : ''}`;
        playerElement.innerHTML = `
            <div>${player.name}</div>
            <div class="player-score">${player.score}</div>
            <div>Round ${gameState.currentRound}</div>
        `;
        playerInfo.appendChild(playerElement);
    });
    
    // Add turn indicator in the middle
    if (gameState.players[gameState.currentPlayerIndex]) {
        const turnIndicator = document.createElement('h2');
        turnIndicator.className = 'turn-indicator';
        turnIndicator.textContent = `${gameState.players[gameState.currentPlayerIndex].name}'s turn`;
        playerInfo.appendChild(turnIndicator);
    }
}

// Update the tiles display
function updateTiles() {
    tilesGrid.innerHTML = '';
    
    gameState.tiles.forEach(tile => {
        const tileElement = document.createElement('div');
        tileElement.className = `tile ${tile.closed ? 'closed' : ''} ${
            gameState.selectedTiles.includes(tile.value) ? 'selected' : ''
        }`;
        tileElement.textContent = tile.value;
        
        if (!tile.closed) {
            tileElement.addEventListener('click', () => toggleTile(tile));
        }
        
        tilesGrid.appendChild(tileElement);
    });
}

// Toggle tile selection
function toggleTile(tile) {
    if (tile.closed || !gameState.diceRolled) return;
    
    const index = gameState.selectedTiles.indexOf(tile.value);
    if (index === -1) {
        gameState.selectedTiles.push(tile.value);
    } else {
        gameState.selectedTiles.splice(index, 1);
    }
    
    updateUI();
    
    // Check if the selected tiles sum to the dice roll
    const sum = gameState.selectedTiles.reduce((a, b) => a + b, 0);
    submitButton.disabled = sum !== gameState.diceRoll;
}

// Update the dice display
function updateDice() {
    diceContainer.innerHTML = '';
    
    if (gameState.diceRoll === 0) {
        // Show question marks for unrolled dice
        diceContainer.innerHTML = '<div class="die">?</div>';
        if (sumOpenTiles() > 6) {
            diceContainer.innerHTML += '<div class="die">?</div>';
        }
        return;
    }
    
    // Always show two dice if sum of open tiles > 6
    if (sumOpenTiles() > 6) {
        // Two dice (split the total into two values that sum to the total)
        const die1 = Math.min(6, Math.max(1, gameState.diceRoll - 6));
        const die2 = gameState.diceRoll - die1;
        diceContainer.innerHTML = createDieElement(die1) + createDieElement(die2);
    } else {
        // Single die for sum <= 6
        diceContainer.innerHTML = createDieElement(gameState.diceRoll);
    }
}

// Create a die element with dots
function createDieElement(value) {
    const dots = [
        [],
        ['center'],
        ['top-left', 'bottom-right'],
        ['top-left', 'center', 'bottom-right'],
        ['top-left', 'top-right', 'bottom-left', 'bottom-right'],
        ['top-left', 'top-right', 'center', 'bottom-left', 'bottom-right'],
        ['top-left', 'top-right', 'middle-left', 'middle-right', 'bottom-left', 'bottom-right']
    ];
    
    let dieHTML = '<div class="die"><div class="die-face">';
    
    for (let i = 0; i < 9; i++) {
        const row = Math.floor(i / 3);
        const col = i % 3;
        let dotClass = '';
        
        if (row === 0 && col === 0) dotClass = 'top-left';
        else if (row === 0 && col === 2) dotClass = 'top-right';
        else if (row === 1 && col === 0) dotClass = 'middle-left';
        else if (row === 1 && col === 1) dotClass = 'center';
        else if (row === 1 && col === 2) dotClass = 'middle-right';
        else if (row === 2 && col === 0) dotClass = 'bottom-left';
        else if (row === 2 && col === 2) dotClass = 'bottom-right';
        
        if (value >= 1 && value <= 6 && dots[value].includes(dotClass)) {
            dieHTML += '<div class="dot"></div>';
        } else {
            dieHTML += '<div class="dot empty"></div>';
        }
    }
    
    dieHTML += '</div></div>';
    return dieHTML;
}

// Update button states
function updateButtons() {
    rollButton.disabled = gameState.diceRolled;
    submitButton.disabled = gameState.selectedTiles.length === 0 || !gameState.diceRolled;
}

// Function to show the final face of the die
function showFinalFace(die, value) {
    const rotations = {
        1: 'rotateX(0) rotateY(0)',
        2: 'rotateX(0) rotateY(180deg)',
        3: 'rotateX(0) rotateY(90deg)',
        4: 'rotateX(0) rotateY(-90deg)',
        5: 'rotateX(90deg) rotateY(0)',
        6: 'rotateX(-90deg) rotateY(0)'
    };
    die.style.transform = rotations[value] || 'rotateX(0) rotateY(0)';
}

// Roll the dice with animation
async function rollDice() {
    if (gameState.diceRolled) return;
    
    const openSum = sumOpenTiles();
    const diceElements = document.querySelectorAll('.die');
    
    // Add rolling class for animation
    diceElements.forEach(die => {
        die.classList.add('rolling');
        // Random initial rotation for more natural look
        die.style.transform = `rotateX(${Math.random() * 360}deg) rotateY(${Math.random() * 360}deg) rotateZ(${Math.random() * 360}deg)`;
    });
    
    // Disable roll button during animation
    rollButton.disabled = true;
    
    // Determine the roll result
    let die1, die2;
    if (openSum <= 6) {
        // Roll one die
        die1 = Math.floor(Math.random() * 6) + 1;
        gameState.diceRoll = die1;
    } else {
        // Roll two dice
        die1 = Math.floor(Math.random() * 6) + 1;
        die2 = Math.floor(Math.random() * 6) + 1;
        gameState.diceRoll = die1 + die2;
    }
    
    // Wait for the rolling animation to complete
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    // Remove rolling class and set final position
    diceElements.forEach((die, index) => {
        die.classList.remove('rolling');
        const value = index === 0 ? die1 : die2;
        showFinalFace(die, value);
    });
    
    gameState.diceRolled = true;
    gameState.selectedTiles = [];
    
    updateUI();
    updateMessage(`You rolled: ${gameState.diceRoll}. Select tiles that sum to ${gameState.diceRoll}`);
    
    // Check if there are any valid moves
    if (!hasValidMove(gameState.diceRoll)) {
        updateMessage(`No valid moves with ${gameState.diceRoll}. Your turn is over.`, 'error');
        // Small delay to show the message before ending the turn
        setTimeout(() => {
            endTurn();
        }, 1500);
        return;
    }
}

// Submit the selected tiles
function submitMove() {
    if (gameState.selectedTiles.length === 0) {
        updateMessage('Please select at least one tile', 'error');
        return;
    }
    
    const sum = gameState.selectedTiles.reduce((a, b) => a + b, 0);
    
    if (sum !== gameState.diceRoll) {
        updateMessage(`Selected tiles sum to ${sum}, but you need ${gameState.diceRoll}`, 'error');
        return;
    }
    
    // Close the selected tiles
    gameState.selectedTiles.forEach(value => {
        const tile = gameState.tiles.find(t => t.value === value);
        if (tile) tile.closed = true;
    });
    
    // Check if all tiles are closed
    if (gameState.tiles.every(tile => tile.closed)) {
        const currentPlayer = gameState.players[gameState.currentPlayerIndex];
        const bonus = 50; // Bonus points for shutting the box
        currentPlayer.score += bonus;
        currentPlayer.roundScores[gameState.currentRound - 1] += bonus;
        
        updateMessage(`🎉 ${currentPlayer.name} shut the box! +${bonus} bonus points!`, 'success');
        updateUI();
        
        // Small delay before ending turn
        setTimeout(() => {
            endTurn();
        }, 2000);
        return;
    }
    
    // Check if there are any valid moves left for the next roll
    const openTiles = gameState.tiles.filter(tile => !tile.closed).map(tile => tile.value);
    const remainingSum = openTiles.reduce((a, b) => a + b, 0);
    let canContinue = false;

    if (remainingSum <= 6) {
        // If remaining sum is 6 or less, check all possible single die rolls
        for (let i = 1; i <= 6; i++) {
            if (hasValidMove(i)) {
                canContinue = true;
                break;
            }
        }
    } else {
        // If remaining sum is more than 6, check all possible two-dice rolls
        for (let i = 1; i <= 6; i++) {
            for (let j = 1; j <= 6; j++) {
                if (hasValidMove(i + j)) {
                    canContinue = true;
                    break;
                }
            }
            if (canContinue) break;
        }
    }

    if (!canContinue) {
        updateMessage('No more valid moves. Your turn is over.', 'error');
        // Small delay to show the message before ending the turn
        setTimeout(() => {
            endTurn();
        }, 1500);
        return;
    }
    
    // Reset for next roll
    gameState.diceRoll = 0;
    gameState.diceRolled = false;
    gameState.selectedTiles = [];
    
    updateUI();
    updateMessage('Press Roll Dice to continue', 'success');
}

// End the current player's turn
function endTurn() {
    const currentPlayer = gameState.players[gameState.currentPlayerIndex];
    const score = sumOpenTiles();
    
    // Set the score for the current round (lower is better)
    currentPlayer.score = score;
    currentPlayer.roundScores[gameState.currentRound - 1] = score;
    
    // Move to next player or next round
    if (gameState.currentPlayerIndex < gameState.players.length - 1) {
        // Next player's turn
        gameState.currentPlayerIndex++;
        
        // Reset for next player
        resetTiles();
        gameState.diceRoll = 0;
        gameState.diceRolled = false;
        gameState.selectedTiles = [];
        
        updateUI();
        updateMessage(`${currentPlayer.name} scored ${score} points. ${gameState.players[gameState.currentPlayerIndex].name}'s turn - all tiles are reset`);
    } else {
        // End of round
        gameState.currentRound++;
        
        if (gameState.currentRound > gameState.totalRounds) {
            // Game over
            endGame();
        } else {
            // Start next round
            startRound();
        }
    }
}

// End the game and show results
function endGame() {
    gameScreen.style.display = 'none';
    gameOverScreen.style.display = 'block';
    
    // Sort players by score (ascending - lower score is better)
    const sortedPlayers = [...gameState.players].sort((a, b) => a.score - b.score);
    
    // Display winner (player with lowest score)
    const winner = sortedPlayers[0];
    finalMessage.innerHTML = `
        <h3>🎉 ${winner.name} wins with ${winner.score} points! 🎉</h3>
        <p>Thanks for playing Shut the Box!</p>
    `;
    
    // Display leaderboard
    leaderboardList.innerHTML = '';
    sortedPlayers.forEach((player, index) => {
        const li = document.createElement('li');
        const medal = index === 0 ? '🥇' : index === 1 ? '🥈' : index === 2 ? '🥉' : '🏅';
        li.innerHTML = `${medal} ${player.name}: ${player.score} points`;
        leaderboardList.appendChild(li);
    });
}

// Reset the game
function resetGame() {
    gameOverScreen.style.display = 'none';
    setupScreen.style.display = 'block';
    setupContainer.style.display = 'flex';
    gameScreen.style.display = 'none';
    
    // Reset game state
    gameState.players = [];
    gameState.currentPlayerIndex = 0;
    gameState.currentRound = 1;
    gameState.tiles = [];
    gameState.selectedTiles = [];
    gameState.diceRoll = 0;
    gameState.gameOver = false;
    gameState.diceRolled = false;
    
    updateMessage('');
}

// Helper function to calculate the sum of open tiles
function sumOpenTiles() {
    return gameState.tiles
        .filter(tile => !tile.closed)
        .reduce((sum, tile) => sum + tile.value, 0);
}

// Helper function to check if there's a valid move with the given dice roll
function hasValidMove(diceRoll) {
    const openTiles = gameState.tiles
        .filter(tile => !tile.closed)
        .map(tile => tile.value);
        
    return canSumToTarget(openTiles, diceRoll);
}

// Helper function to check if a subset of numbers can sum to the target
function canSumToTarget(numbers, target) {
    if (target === 0) return true;
    if (numbers.length === 0 || target < 0) return false;
    
    // Check if any number is exactly equal to the target
    if (numbers.includes(target)) return true;
    
    // Try including the first number or excluding it
    const [first, ...rest] = numbers;
    return canSumToTarget(rest, target - first) || canSumToTarget(rest, target);
}

// Update the message display
function updateMessage(text, type = '') {
    messageElement.textContent = text;
    messageElement.className = 'message';
    if (type) {
        messageElement.classList.add(type);
    }
}

// Initialize the game when the page loads
window.addEventListener('DOMContentLoaded', initGame);
