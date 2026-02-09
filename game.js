const canvas = document.getElementById('game-canvas');
const ctx = canvas.getContext('2d');
const currentPlayerDisplay = document.getElementById('current-player');
const restartBtn = document.getElementById('restart-btn');

// Game settings
const BOARD_SIZE = 15;
const CELL_SIZE = 40;
const PIECE_RADIUS = 18;

// Canvas size
canvas.width = BOARD_SIZE * CELL_SIZE + CELL_SIZE;
canvas.height = BOARD_SIZE * CELL_SIZE + CELL_SIZE;

// Game state
let board = [];
let currentPlayer = 1; // 1 for black, 2 for white
let gameOver = false;

// Initialize the game
function initGame() {
    board = Array(BOARD_SIZE).fill(null).map(() => Array(BOARD_SIZE).fill(0));
    currentPlayer = 1;
    gameOver = false;
    updatePlayerDisplay();
    drawBoard();
}

// Update current player display
function updatePlayerDisplay() {
    const playerName = currentPlayer === 1 ? 'Black' : 'White';
    currentPlayerDisplay.textContent = `Current Player: ${playerName}`;
    currentPlayerDisplay.style.color = currentPlayer === 1 ? '#333' : '#666';
}

// Draw the game board
function drawBoard() {
    ctx.fillStyle = '#DEB887';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Draw grid lines
    ctx.strokeStyle = '#8B4513';
    ctx.lineWidth = 1;

    for (let i = 0; i < BOARD_SIZE; i++) {
        // Vertical lines
        ctx.beginPath();
        ctx.moveTo(CELL_SIZE / 2 + i * CELL_SIZE, CELL_SIZE / 2);
        ctx.lineTo(CELL_SIZE / 2 + i * CELL_SIZE, canvas.height - CELL_SIZE / 2);
        ctx.stroke();

        // Horizontal lines
        ctx.beginPath();
        ctx.moveTo(CELL_SIZE / 2, CELL_SIZE / 2 + i * CELL_SIZE);
        ctx.lineTo(canvas.width - CELL_SIZE / 2, CELL_SIZE / 2 + i * CELL_SIZE);
        ctx.stroke();
    }

    // Draw star points
    const starPoints = [
        [3, 3], [3, 7], [3, 11],
        [7, 3], [7, 7], [7, 11],
        [11, 3], [11, 7], [11, 11]
    ];

    ctx.fillStyle = '#8B4513';
    starPoints.forEach(([x, y]) => {
        ctx.beginPath();
        ctx.arc(
            CELL_SIZE / 2 + x * CELL_SIZE,
            CELL_SIZE / 2 + y * CELL_SIZE,
            4,
            0,
            Math.PI * 2
        );
        ctx.fill();
    });

    // Draw pieces
    for (let i = 0; i < BOARD_SIZE; i++) {
        for (let j = 0; j < BOARD_SIZE; j++) {
            if (board[i][j] !== 0) {
                drawPiece(i, j, board[i][j]);
            }
        }
    }
}

// Draw a piece
function drawPiece(row, col, player) {
    const x = CELL_SIZE / 2 + col * CELL_SIZE;
    const y = CELL_SIZE / 2 + row * CELL_SIZE;

    // Draw shadow
    ctx.fillStyle = 'rgba(0, 0, 0, 0.3)';
    ctx.beginPath();
    ctx.arc(x + 2, y + 2, PIECE_RADIUS, 0, Math.PI * 2);
    ctx.fill();

    // Draw piece
    ctx.fillStyle = player === 1 ? '#000' : '#FFF';
    ctx.beginPath();
    ctx.arc(x, y, PIECE_RADIUS, 0, Math.PI * 2);
    ctx.fill();

    // Add gradient for 3D effect
    const gradient = ctx.createRadialGradient(x - 5, y - 5, 0, x, y, PIECE_RADIUS);
    gradient.addColorStop(0, player === 1 ? 'rgba(80, 80, 80, 0.5)' : 'rgba(255, 255, 255, 0.8)');
    gradient.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = gradient;
    ctx.fill();

    // Draw border for white piece
    if (player === 2) {
        ctx.strokeStyle = '#CCC';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.arc(x, y, PIECE_RADIUS, 0, Math.PI * 2);
        ctx.stroke();
    }
}

// Check if a position is valid
function isValidPosition(row, col) {
    return row >= 0 && row < BOARD_SIZE && col >= 0 && col < BOARD_SIZE;
}

// Check if there's a winner
function checkWinner(row, col, player) {
    const directions = [
        [0, 1],   // Horizontal
        [1, 0],   // Vertical
        [1, 1],   // Diagonal
        [1, -1]   // Anti-diagonal
    ];

    for (const [dx, dy] of directions) {
        let count = 1;

        // Check in positive direction
        for (let i = 1; i < 5; i++) {
            const newRow = row + dx * i;
            const newCol = col + dy * i;
            if (isValidPosition(newRow, newCol) && board[newRow][newCol] === player) {
                count++;
            } else {
                break;
            }
        }

        // Check in negative direction
        for (let i = 1; i < 5; i++) {
            const newRow = row - dx * i;
            const newCol = col - dy * i;
            if (isValidPosition(newRow, newCol) && board[newRow][newCol] === player) {
                count++;
            } else {
                break;
            }
        }

        if (count >= 5) {
            return true;
        }
    }

    return false;
}

// Handle canvas click
function handleClick(event) {
    if (gameOver) return;

    const rect = canvas.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;

    const col = Math.round((x - CELL_SIZE / 2) / CELL_SIZE);
    const row = Math.round((y - CELL_SIZE / 2) / CELL_SIZE);

    if (isValidPosition(row, col) && board[row][col] === 0) {
        board[row][col] = currentPlayer;
        drawBoard();

        if (checkWinner(row, col, currentPlayer)) {
            gameOver = true;
            const playerName = currentPlayer === 1 ? 'Black' : 'White';
            setTimeout(() => {
                alert(`${playerName} wins!`);
            }, 100);
            return;
        }

        // Check for draw
        let isDraw = true;
        for (let i = 0; i < BOARD_SIZE; i++) {
            for (let j = 0; j < BOARD_SIZE; j++) {
                if (board[i][j] === 0) {
                    isDraw = false;
                    break;
                }
            }
        }

        if (isDraw) {
            gameOver = true;
            setTimeout(() => {
                alert("It's a draw!");
            }, 100);
            return;
        }

        currentPlayer = currentPlayer === 1 ? 2 : 1;
        updatePlayerDisplay();
    }
}

// Event listeners
canvas.addEventListener('click', handleClick);
restartBtn.addEventListener('click', initGame);

// Start the game
initGame();
