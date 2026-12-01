
const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

const scoreElement = document.getElementById("score");
const energyElement = document.getElementById("energy");
const bestElement = document.getElementById("best");

const overlay = document.getElementById("overlay");
const overlayTitle = document.getElementById("overlayTitle");
const overlayMessage = document.getElementById("overlayMessage");
const startButton = document.getElementById("startButton");

const WIDTH = canvas.width;
const HEIGHT = canvas.height;

let gameRunning = false;
let paused = false;
let score = 0;
let energy = 0;
let speed = 4;
let frame = 0;
let best = Number(localStorage.getItem("magneticBest")) || 0;

bestElement.textContent = best;

const keys = {};

const player = {
    x: WIDTH / 2 - 18,
    y: HEIGHT - 120,
    width: 36,
    height: 58,
    speed: 5
};

let obstacles = [];
let orbs = [];
let roadLines = [];
let magneticActive = false;

for (let i = 0; i < 10; i++) {
    roadLines.push(i * 100);
}

// Keyboard controls
document.addEventListener("keydown", (e) => {
    keys[e.key.toLowerCase()] = true;

    if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", " "].includes(e.key)) {
        e.preventDefault();
    }

    if (e.key.toLowerCase() === "p" && gameRunning) {
        paused = !paused;
    }
});

document.addEventListener("keyup", (e) => {
    keys[e.key.toLowerCase()] = false;
});

// Start game
startButton.addEventListener("click", startGame);

function startGame() {
    score = 0;
    energy = 0;
    speed = 6;
    frame = 0;

    obstacles = [];
    orbs = [];

    player.x = WIDTH / 2 - player.width / 2;
    player.y = HEIGHT - 120;

    paused = false;
    gameRunning = true;

    overlay.style.display = "none";

    updateDashboard();
}

// Dashboard
function updateDashboard() {
    scoreElement.textContent = Math.floor(score);
    energyElement.textContent = energy;
    bestElement.textContent = best;
}

// Draw road
function drawRoad() {
    ctx.fillStyle = "#171d2d";
    ctx.fillRect(0, 0, WIDTH, HEIGHT);

    ctx.fillStyle = "#30394d";
    ctx.fillRect(55, 0, 370, HEIGHT);

    ctx.strokeStyle = "#00d9ff";
    ctx.lineWidth = 3;

    ctx.beginPath();
    ctx.moveTo(55, 0);
    ctx.lineTo(55, HEIGHT);
    ctx.moveTo(425, 0);
    ctx.lineTo(425, HEIGHT);
    ctx.stroke();
    ctx.fillStyle = "#00eaff";

    for(let i=0;i<HEIGHT;i += 80){
        ctx.fillRect(25, i, 8, 25);
        ctx.fillRect(447, i, 8, 25);
    }

    // Moving road lines
    ctx.fillStyle = "#d5dbea";

    for (let i = 0; i < roadLines.length; i++) {
        ctx.fillRect(237, roadLines[i], 6, 45);

        if (gameRunning && !paused) {
            roadLines[i] += speed;
        }

        if (roadLines[i] > HEIGHT) {
            roadLines[i] = -100;
        }
    }
}

// Draw player car
function drawPlayer() {
    // Magnetic field
    if (magneticActive) {
        ctx.beginPath();
        ctx.arc(
            player.x + player.width / 2,
            player.y + player.height / 2,
            110,
            0,
            Math.PI * 2
        );

        ctx.strokeStyle = "rgba(0, 234, 255, 0.65)";
        ctx.lineWidth = 3;
        ctx.stroke();
        ctx.shadowBlur=15;
        ctx.shadowColor="00eaff";
    }

    // Car body
    ctx.fillStyle = "#00eaff";
    ctx.fillRect(player.x, player.y, player.width, player.height);

    // Windshield
    ctx.fillStyle = "#102d48";
    ctx.fillRect(player.x + 6, player.y + 10, 24, 14);

    // Rear window
    ctx.fillStyle = "#102d48";
    ctx.fillRect(player.x + 6, player.y + 34, 24, 12);

    // Headlights
    ctx.fillStyle = "#fff9a6";
    ctx.fillRect(player.x + 3, player.y + 2, 8, 5);
    ctx.fillRect(player.x + 25, player.y + 2, 8, 5);

    // Wheels
    ctx.fillStyle = "#080808";
    ctx.fillRect(player.x - 4, player.y + 9, 5, 15);
    ctx.fillRect(player.x + 35, player.y + 9, 5, 15);
    ctx.fillRect(player.x - 4, player.y + 36, 5, 15);
    ctx.fillRect(player.x + 35, player.y + 36, 5, 15);
}

// Move player
function movePlayer() {
    if (keys["arrowleft"] || keys["a"]) {
        player.x -= player.speed;
    }

    if (keys["arrowright"] || keys["d"]) {
        player.x += player.speed;
    }

    if (keys["arrowup"] || keys["w"]) {
        player.y -= player.speed;
    }

    if (keys["arrowdown"] || keys["s"]) {
        player.y += player.speed;
    }
    if (keys["shift"]){
        player.speed=8;
    }
    else{
        player.speed=6;
    }

    player.x = Math.max(65, Math.min(415 - player.width, player.x));
    player.y = Math.max(10, Math.min(HEIGHT - player.height - 10, player.y));

    magneticActive = keys[" "] && energy > 0;

    // Magnetic power consumes energy
    if (magneticActive && frame % 15 === 0) {
        energy--;
    }
}

// Create obstacles
function createObstacle() {
    const x = 75 + Math.random() * 320;

    obstacles.push({
        x: Math.min(x, 385),
        y: -70,
        width: 35,
        height: 45,
        speed: 2 + Math.random() * 3
    });
}

// Create energy orbs
function createOrb() {
    orbs.push({
        x: 85 + Math.random() * 310,
        y: -20,
        radius: 10
    });
}

// Draw obstacles
function drawObstacles() {
    const obstacleColors=["#ff3b55","#ff8800","#ff00aa"];
    obstacles.forEach((obstacle,index) => {
        ctx.fillstyle=obstacleColors[index % obstacleColors.length];
    })

    obstacles.forEach(obstacle => {
        ctx.fillRect(
            obstacle.x,
            obstacle.y,
            obstacle.width,
            obstacle.height
        );

        ctx.fillStyle = "#ff9aa8";
        ctx.fillRect(obstacle.x + 6, obstacle.y + 6, 23, 6);
        ctx.fillStyle = "#ff3b55";

        if (gameRunning && !paused) {
            obstacle.y += speed + obstacle.speed;
        }
    });
}

// Draw energy orbs
function drawOrbs() {
    orbs.forEach(orb => {
        if (magneticActive) {
            const dx = player.x + player.width / 2 - orb.x;
            const dy = player.y + player.height / 2 - orb.y;
            const distance = Math.sqrt(dx * dx + dy * dy);

            if (distance < 110) {
                orb.x += dx * 0.08;
                orb.y += dy * 0.08;
            }
        }

        ctx.beginPath();
        ctx.arc(orb.x, orb.y, orb.radius, 0, Math.PI * 2);
        ctx.fillStyle = "#ffe600";
        ctx.shadowBlur = 15;
        ctx.shadowColor = "#ffe600";
        ctx.fill();
        ctx.shadowBlur = 0;

        if (gameRunning && !paused) {
            orb.y += speed;
        }
    });
}

// Collision detection
function checkCollision(a, b) {
    return (
        a.x < b.x + b.width &&
        a.x + a.width > b.x &&
        a.y < b.y + b.height &&
        a.y + a.height > b.y
    );
}

function checkCollisions() {
    for (const obstacle of obstacles) {
        if (checkCollision(player, obstacle)) {
            endGame();
            return;
        }
    }

    orbs = orbs.filter(orb => {
        const dx = player.x + player.width / 2 - orb.x;
        const dy = player.y + player.height / 2 - orb.y;
        const distance = Math.sqrt(dx * dx + dy * dy);

        if (distance < 28) {
            energy += 1;
            score += 50;
            return false;
        }

        return orb.y < HEIGHT + 20;
    });

    obstacles = obstacles.filter(obstacle => {
        return obstacle.y < HEIGHT + 60;
    });
}

// Game over
function endGame() {
    gameRunning = false;

    if (score > best) {
        best = Math.floor(score);
        localStorage.setItem("magneticBest", best);
    }

    updateDashboard();

    overlayTitle.textContent = "GAME OVER!";
    overlayMessage.textContent =
        "Your score: " + Math.floor(score) +
        " | Energy collected: " + energy;

    startButton.textContent = "PLAY AGAIN";
    overlay.style.display = "flex";
}

// Main game loop
function gameLoop() {
    ctx.clearRect(0, 0, WIDTH, HEIGHT);

    drawRoad();

    if (gameRunning && !paused) {
        frame++;

        movePlayer();

        if (frame % 75 === 0) {
            createObstacle();
        }

        if (frame % 110 === 0) {
            createOrb();
        }

        score += 0.1;
        speed = Math.min(9, 4 + score / 500);

        checkCollisions();
        updateDashboard();
    }

    drawOrbs();
    drawObstacles();
    drawPlayer();

    if (paused && gameRunning) {
        ctx.fillStyle = "rgba(0,0,0,0.7)";
        ctx.fillRect(0, 0, WIDTH, HEIGHT);

        ctx.fillStyle = "#00eaff";
        ctx.font = "bold 38px Arial";
        ctx.textAlign = "center";
        ctx.fillText("PAUSED", WIDTH / 2, HEIGHT / 2);
    }

    requestAnimationFrame(gameLoop);
}

gameLoop();
