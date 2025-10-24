// Get the canvas and its drawing context
const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

// --- 1. Game State & Global Variables ---
const W = canvas.width;
const H = canvas.height;
let score = 0;
let lives = 3; // "Bin of the ball"
let gameState = 'MENU'; // 'MENU', 'PLAYING', 'GAMEOVER', 'WIN'

// --- 2. Paddle Variables ---
const paddleW = 100;
const paddleH = 15;
let paddleX = (W - paddleW) / 2;
const paddleSpeed = 7;

// --- 3. Ball (Asteroid) Variables ---
const ballRadius = 8;
let ballX = W / 2;
let ballY = H - 30;
let dx = 4; // Initial horizontal speed
let dy = -4; // Initial vertical speed (moving up)

// --- 4. Input Tracking (reused from previous step) ---
let rightPressed = false;
let leftPressed = false;

// --- 5. Background Elements (Stars & Moon) ---
// Simple structure for stars
const stars = [];
for (let i = 0; i < 100; i++) {
    stars.push({
        x: Math.random() * W,
        y: Math.random() * H,
        radius: Math.random() * 2,
        color: 'rgba(255, 255, 255, ' + (0.5 + Math.random() * 0.5) + ')'
    });
}
// Moon coordinates (simple circle)
const moon = { x: 100, y: 100, radius: 40, color: '#f0f0f0' };

// --- 6. Bricks (Celestial Bodies) Setup ---
const brickRowCount = 5;
const brickColumnCount = 8;
const brickWidth = 75;
const brickHeight = 20;
const brickPadding = 10;
const brickOffsetTop = 50;
const brickOffsetLeft = 30;

// The 2D array to hold all brick objects
const bricks = [];
function createBricks() {
    for (let c = 0; c < brickColumnCount; c++) {
        bricks[c] = [];
        for (let r = 0; r < brickRowCount; r++) {
            // status: 1 = visible (active), 0 = destroyed
            bricks[c][r] = { x: 0, y: 0, status: 1, points: 10 }; 
        }
    }
}
createBricks();


// --------------------------------------------------------------------------
// --- Core Drawing Functions ---

function drawStars() {
    stars.forEach(star => {
        ctx.beginPath();
        ctx.arc(star.x, star.y, star.radius, 0, Math.PI * 2);
        ctx.fillStyle = star.color;
        ctx.fill();
        ctx.closePath();
    });
}

function drawMoon() {
    ctx.beginPath();
    ctx.arc(moon.x, moon.y, moon.radius, 0, Math.PI * 2);
    ctx.fillStyle = moon.color;
    ctx.shadowColor = 'white';
    ctx.shadowBlur = 15;
    ctx.fill();
    ctx.shadowBlur = 0; // Reset shadow
    ctx.closePath();
}

function drawPaddle() {
    ctx.beginPath();
    ctx.rect(paddleX, H - paddleH, paddleW, paddleH);
    ctx.fillStyle = "#0095DD"; // Blue spaceship
    ctx.fill();
    ctx.closePath();
}

function drawBall() {
    ctx.beginPath();
    ctx.arc(ballX, ballY, ballRadius, 0, Math.PI * 2);
    ctx.fillStyle = "#FF7F50"; // Coral/Orange Asteroid
    ctx.fill();
    ctx.closePath();
}

function drawBricks() {
    for (let c = 0; c < brickColumnCount; c++) {
        for (let r = 0; r < brickRowCount; r++) {
            const b = bricks[c][r];
            if (b.status === 1) { // Only draw if the brick is active
                // Calculate brick position
                const brickX = (c * (brickWidth + brickPadding)) + brickOffsetLeft;
                const brickY = (r * (brickHeight + brickPadding)) + brickOffsetTop;
                b.x = brickX;
                b.y = brickY;
                
                ctx.beginPath();
                ctx.rect(brickX, brickY, brickWidth, brickHeight);
                // Alternate colors for a more celestial look
                ctx.fillStyle = r % 2 === 0 ? "#7CFC00" : "#BA55D3"; 
                ctx.fill();
                ctx.closePath();
            }
        }
    }
}

function drawScore() {
    ctx.font = "16px Arial";
    ctx.fillStyle = "#FFFFFF";
    ctx.fillText("Score: " + score, 8, 20); // Top left
}

function drawLives() {
    ctx.font = "16px Arial";
    ctx.fillStyle = "#FFFFFF";
    // Show lives in the top right
    ctx.fillText("Lives: " + lives, W - 65, 20); 
}

// --------------------------------------------------------------------------
// --- Game Logic Functions ---

function collisionDetection() {
    for (let c = 0; c < brickColumnCount; c++) {
        for (let r = 0; r < brickRowCount; r++) {
            const b = bricks[c][r];
            if (b.status === 1) {
                // Check if the ball is within the brick's boundaries
                if (ballX + ballRadius > b.x && ballX - ballRadius < b.x + brickWidth &&
                    ballY + ballRadius > b.y && ballY - ballRadius < b.y + brickHeight) {
                    
                    dy = -dy; // Reverse the ball direction
                    b.status = 0; // Destroy the brick
                    score += b.points; // Add points to score

                    // Check for win condition
                    if (score === brickRowCount * brickColumnCount * 10) {
                        gameState = 'WIN';
                    }
                }
            }
        }
    }
}

function moveBall() {
    // 1. Wall Bounce (Left/Right)
    if (ballX + dx > W - ballRadius || ballX + dx < ballRadius) {
        dx = -dx;
    }
    
    // 2. Wall Bounce (Top)
    if (ballY + dy < ballRadius) {
        dy = -dy;
    } 
    
    // 3. Paddle Bounce
    // Check if ball is at paddle height AND within paddle width
    else if (ballY + dy > H - ballRadius - paddleH) {
        if (ballX > paddleX && ballX < paddleX + paddleW) {
            dy = -dy;
        } 
        
        // 4. Lost Ball (Bottom)
        else {
            lives--; // Decrement a life
            if (!lives) {
                gameState = 'GAMEOVER';
            } else {
                // Reset ball and paddle for the next life
                ballX = W / 2;
                ballY = H - 30;
                dx = 4;
                dy = -4;
                paddleX = (W - paddleW) / 2;
            }
        }
    }
    
    // Apply movement vectors
    ballX += dx;
    ballY += dy;
}

function movePaddle() {
    if (rightPressed && paddleX < W - paddleW) {
        paddleX += paddleSpeed;
    } else if (leftPressed && paddleX > 0) {
        paddleX -= paddleSpeed;
    }
}

// --------------------------------------------------------------------------
// --- Screen States ---

function drawMenu() {
    ctx.clearRect(0, 0, W, H);
    drawStars();
    drawMoon();
    
    ctx.textAlign = 'center';
    ctx.fillStyle = "#FFFFFF";
    
    ctx.font = "48px Arial";
    ctx.fillText("ASTRO-BOUNCE", W / 2, H / 3);
    
    ctx.font = "24px Arial";
    ctx.fillText("Press SPACE to Start", W / 2, H / 2);
    
    ctx.font = "16px Arial";
    ctx.fillText("Use LEFT and RIGHT Arrows to move.", W / 2, H / 2 + 40);
}

function drawPlaying() {
    // Clear canvas
    ctx.clearRect(0, 0, W, H);
    
    // 1. Background
    drawStars();
    drawMoon();

    // 2. Game Elements
    drawBricks();
    drawBall();
    drawPaddle();
    
    // 3. Info
    drawScore();
    drawLives();

    // 4. Logic Updates
    collisionDetection();
    moveBall();
    movePaddle();
}

function drawGameOver() {
    ctx.textAlign = 'center';
    ctx.fillStyle = "#FF0000";
    ctx.font = "60px Arial";
    ctx.fillText("GAME OVER", W / 2, H / 2 - 30);
    
    ctx.fillStyle = "#FFFFFF";
    ctx.font = "24px Arial";
    ctx.fillText("Final Score: " + score, W / 2, H / 2 + 20);
    ctx.fillText("Press SPACE to Play Again", W / 2, H / 2 + 60);
}

function drawWin() {
    ctx.textAlign = 'center';
    ctx.fillStyle = "#FFFF00";
    ctx.font = "60px Arial";
    ctx.fillText("YOU WIN!", W / 2, H / 2 - 30);
    
    ctx.fillStyle = "#FFFFFF";
    ctx.font = "24px Arial";
    ctx.fillText("Score: " + score, W / 2, H / 2 + 20);
    ctx.fillText("Press SPACE to Play Again", W / 2, H / 2 + 60);
}

// --------------------------------------------------------------------------
// --- Event Handlers & Game Loop ---

document.addEventListener("keydown", keyDownHandler, false);
document.addEventListener("keyup", keyUpHandler, false);

function keyDownHandler(e) {
    if (e.key === "Right" || e.key === "ArrowRight") {
        rightPressed = true;
    } else if (e.key === "Left" || e.key === "ArrowLeft") {
        leftPressed = true;
    } 
    // Handle state transitions with the SPACE bar
    else if (e.key === " ") {
        if (gameState === 'MENU' || gameState === 'GAMEOVER' || gameState === 'WIN') {
            resetGame();
            gameState = 'PLAYING';
        }
    }
}

function keyUpHandler(e) {
    if (e.key === "Right" || e.key === "ArrowRight") {
        rightPressed = false;
    } else if (e.key === "Left" || e.key === "ArrowLeft") {
        leftPressed = false;
    }
}

function resetGame() {
    score = 0;
    lives = 3;
    ballX = W / 2;
    ballY = H - 30;
    dx = 4;
    dy = -4;
    paddleX = (W - paddleW) / 2;
    createBricks(); // Reinitialize all the bricks
}


function draw() {
    if (gameState === 'MENU') {
        drawMenu();
    } else if (gameState === 'PLAYING') {
        drawPlaying();
    } else if (gameState === 'GAMEOVER') {
        drawGameOver();
    } else if (gameState === 'WIN') {
        drawWin();
    }
    
    // Keep the game loop running
    requestAnimationFrame(draw);
}

// Start the game loop!
draw();