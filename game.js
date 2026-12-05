
const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

const scoreElement = document.getElementById("score");
const energyElement = document.getElementById("energy");
const attachmentElement = document.getElementById("attachment");
const levelElement = document.getElementById("level");
const timerElement = document.getElementById("timer");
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
let level = 1;
let levelElapsed = 0;
let attachment = 3;
let magneticPolarity = 1;
let roadShift = 0;
let nextLevel = 1;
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
let trackSections = [];
let roadLines = [];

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

    if (e.code === "Space" && gameRunning && !paused && !e.repeat) {
        magneticPolarity *= -1;
    }
});

document.addEventListener("keyup", (e) => {
    keys[e.key.toLowerCase()] = false;
});

// Start game
startButton.addEventListener("click", () => {
    if (nextLevel === 1) {
        startGame();
    } else {
        startLevel(nextLevel);
    }
});

function startGame() {
    score = 0;
    energy = 0;
    nextLevel = 1;
    startLevel(1);
}

function startLevel(levelNumber) {
    level = levelNumber;
    levelElapsed = 0;
    frame = 0;
    obstacles = [];
    orbs = [];
    trackSections = [];
    roadShift = 0;
    attachment = level === 1 ? 3 : 2;
    magneticPolarity = 1;
    speed = level === 1 ? 4 : 6;

    player.x = WIDTH / 2 - player.width / 2;
    player.y = HEIGHT - 120;

    paused = false;
    gameRunning = true;

    overlay.style.display = "none";
    updateDashboard();
}

function finishLevelOne() {
    gameRunning = false;
    nextLevel = 2;
    overlayTitle.textContent = "LEVEL 1 COMPLETE";
    overlayMessage.textContent =
        "Polarity basics mastered! Level 2 adds shifting track geometry and a 45-second countdown.";
    startButton.textContent = "START LEVEL 2";
    overlay.style.display = "flex";
    saveBestScore();
    updateDashboard();
}

// Dashboard
function updateDashboard() {
    scoreElement.textContent = Math.floor(score);
    energyElement.textContent = energy;
    attachmentElement.textContent = attachment;
    levelElement.textContent = level;
    timerElement.textContent = Math.max(0, Math.ceil(((level === 1 ? 30 : 45) * 60 - levelElapsed) / 60));
    bestElement.textContent = best;
}

// Draw road
function drawRoad() {
    ctx.fillStyle = "#171d2d";
    ctx.fillRect(0, 0, WIDTH, HEIGHT);

    ctx.fillStyle = "#30394d";
    const roadLeft = 55 + roadShift;
    const roadRight = 425 + roadShift;
    ctx.fillRect(roadLeft, 0, roadRight - roadLeft, HEIGHT);

    ctx.strokeStyle = "#00d9ff";
    ctx.lineWidth = 3;

    ctx.beginPath();
    ctx.moveTo(roadLeft, 0);
    ctx.lineTo(roadLeft, HEIGHT);
    ctx.moveTo(roadRight, 0);
    ctx.lineTo(roadRight, HEIGHT);
    ctx.stroke();
    ctx.fillStyle = "#00eaff";

    for(let i=0;i<HEIGHT;i += 80){
        ctx.fillRect(25 + roadShift, i, 8, 25);
        ctx.fillRect(447 + roadShift, i, 8, 25);
    }

    // Moving road lines
    ctx.fillStyle = "#d5dbea";

    for (let i = 0; i < roadLines.length; i++) {
        ctx.fillRect(237 + roadShift, roadLines[i], 6, 45);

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
    const polarityColor = magneticPolarity === 1 ? "#00eaff" : "#ff69e8";
    ctx.strokeStyle = polarityColor;
    ctx.lineWidth = 3;
    ctx.shadowBlur = 12;
    ctx.shadowColor = polarityColor;
    ctx.strokeRect(player.x - 4, player.y - 4, player.width + 8, player.height + 8);
    ctx.shadowBlur = 0;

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
    player.speed = keys["shift"] ? 8 : 6;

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

    const roadLeft = 65 + roadShift;
    const roadRight = 415 + roadShift;
    player.x = Math.max(roadLeft, Math.min(roadRight - player.width, player.x));
    player.y = Math.max(10, Math.min(HEIGHT - player.height - 10, player.y));
}

// Create obstacles
function createObstacle() {
    const x = 75 + roadShift + Math.random() * 320;

    obstacles.push({
        x: Math.min(x, 385 + roadShift),
        y: -70,
        width: 35,
        height: 45,
        speed: 2 + Math.random() * 3
    });
}

// Create energy orbs
function createOrb() {
    orbs.push({
        x: 85 + roadShift + Math.random() * 310,
        y: -20,
        radius: 10
    });
}

function createTrackSection() {
    trackSections.push({
        y: -64,
        height: 56,
        polarity: Math.random() < 0.5 ? 1 : -1,
        resolved: false
    });
}

// Draw obstacles
function drawObstacles() {
    const obstacleColors=["#ff3b55","#ff8800","#ff00aa"];
    obstacles.forEach((obstacle, index) => {
        ctx.fillStyle = obstacleColors[index % obstacleColors.length];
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
        const drawRadius = 10 + Math.sin(frame * 0.1) * 2;

        ctx.beginPath();
        ctx.arc(orb.x, orb.y, drawRadius, 0, Math.PI * 2);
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

function drawTrackSections() {
    trackSections.forEach(section => {
        const color = section.polarity === 1 ? "#00eaff" : "#ff69e8";
        ctx.fillStyle = section.polarity === 1
            ? "rgba(0, 234, 255, 0.22)"
            : "rgba(255, 105, 232, 0.22)";
        ctx.fillRect(61 + roadShift, section.y, 358, section.height);
        ctx.strokeStyle = color;
        ctx.lineWidth = 3;
        ctx.strokeRect(61 + roadShift, section.y, 358, section.height);
        ctx.fillStyle = color;
        ctx.font = "bold 18px Arial";
        ctx.textAlign = "center";
        ctx.fillText(
            "MATCH " + (section.polarity === 1 ? "+ POLARITY" : "- POLARITY"),
            WIDTH / 2 + roadShift,
            section.y + 35
        );

        if (gameRunning && !paused) {
            section.y += speed;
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

    for (const section of trackSections) {
        if (
            !section.resolved &&
            player.y < section.y + section.height &&
            player.y + player.height > section.y
        ) {
            section.resolved = true;
            if (section.polarity === magneticPolarity) {
                score += 100;
            } else {
                attachment--;
                score = Math.max(0, score - 50);
                if (attachment <= 0) {
                    endGame("You lost magnetic attachment. Match the glowing track polarity next time.");
                    return;
                }
            }
        }
    }

    trackSections = trackSections.filter(section => section.y < HEIGHT + section.height);
}

// Game over
function saveBestScore() {
    if (score > best) {
        best = Math.floor(score);
        localStorage.setItem("magneticBest", best);
    }
}

function completeLevelTwo() {
    gameRunning = false;
    nextLevel = 1;
    saveBestScore();
    updateDashboard();
    overlayTitle.textContent = "RALLY COMPLETE!";
    overlayMessage.textContent =
        "You mastered both levels! Final score: " + Math.floor(score) +
        " | Energy collected: " + energy;
    startButton.textContent = "PLAY AGAIN";
    overlay.style.display = "flex";
}

function endGame(message) {
    gameRunning = false;
    nextLevel = 1;
    saveBestScore();
    updateDashboard();

    overlayTitle.textContent = "RALLY OVER";
    overlayMessage.textContent = message ||
        "Your score: " + Math.floor(score) + " | Energy collected: " + energy;
    startButton.textContent = "PLAY AGAIN";
    overlay.style.display = "flex";
}

// Main game loop
function gameLoop() {
    ctx.clearRect(0, 0, WIDTH, HEIGHT);

    if (gameRunning && !paused) {
        roadShift = level === 2 ? Math.sin(frame / 110) * 24 : 0;
    }
    drawRoad();

    if (gameRunning && !paused) {
        frame++;
        levelElapsed++;

        movePlayer();

        if (level === 1 && frame > 300 && frame % 240 === 0) {
            createObstacle();
        } else if (level === 2 && frame % 75 === 0) {
            createObstacle();
        }

        if (frame % (level === 1 ? 110 : 90) === 0) {
            createOrb();
        }

        if (frame % (level === 1 ? 150 : 90) === 0) {
            createTrackSection();
        }

        score += 0.1;
        speed = level === 1
            ? Math.min(6, 4 + levelElapsed / 1800)
            : Math.min(9, 6 + levelElapsed / 1800);

        checkCollisions();
        if (gameRunning) {
            const levelDuration = (level === 1 ? 30 : 45) * 60;
            if (levelElapsed >= levelDuration) {
                if (level === 1) {
                    finishLevelOne();
                } else {
                    completeLevelTwo();
                }
            }
        }
        updateDashboard();
    }

    drawOrbs();
    drawTrackSections();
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

    if (gameRunning) {
        ctx.fillStyle = magneticPolarity === 1 ? "#00eaff" : "#ff69e8";
        ctx.font = "bold 16px Arial";
        ctx.textAlign = "left";
        ctx.fillText("POLARITY: " + (magneticPolarity === 1 ? "+" : "-"), 72, 30);
    }

    requestAnimationFrame(gameLoop);
}

gameLoop();
