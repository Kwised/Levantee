const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

let player = { x: 180, y: 550, width: 40, height: 40, color: 'cyan', lives: 5 };
let bullets = [];
let enemies = [];
let wave = 1;

function getEnemyCountForWave(w) {
  return 1 + (w - 1) * 2;
}

const playerImg = new Image();
playerImg.src = 'player.png';

function drawPlayer() {
  ctx.drawImage(playerImg, player.x, player.y, player.width, player.height);
}

function drawBullets() {
  ctx.fillStyle = 'yellow';
  bullets.forEach(b => ctx.fillRect(b.x, b.y, 5, 10));
}

function drawEnemies() {
  ctx.fillStyle = 'red';
  enemies.forEach(e => ctx.fillRect(e.x, e.y, 30, 30));
}

function drawLives() {
  for (let i = 0; i < player.lives; i++) {
    ctx.fillStyle = 'red';
    ctx.beginPath();
    const x = canvas.width - 20 - i * 20;
    const y = 20;
    ctx.moveTo(x, y);
    ctx.arc(x - 5, y, 5, 0, Math.PI, false);
    ctx.arc(x + 5, y, 5, 0, Math.PI, false);
    ctx.lineTo(x, y + 10);
    ctx.closePath();
    ctx.fill();
  }
}

function updateGame() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  drawPlayer();
  drawBullets();
  drawEnemies();
  drawLives();

  bullets = bullets.map(b => ({ ...b, y: b.y - 5 })).filter(b => b.y > 0);
  enemies = enemies.map(e => ({ ...e, y: e.y + 1 }));

  checkCollisions();
  if (enemies.length === 0) nextWave();

  ctx.fillStyle = "white";
  ctx.font = "14px Arial";
  ctx.fillText(`Wave: ${wave}/100`, 10, 20);
}

function checkCollisions() {
  bullets.forEach((b, bi) => {
    enemies.forEach((e, ei) => {
      if (
        b.x < e.x + 30 &&
        b.x + 5 > e.x &&
        b.y < e.y + 30 &&
        b.y + 10 > e.y
      ) {
        enemies.splice(ei, 1);
        bullets.splice(bi, 1);
      }
    });
  });

  enemies.forEach((e, ei) => {
    if (
      e.x < player.x + player.width &&
      e.x + 30 > player.x &&
      e.y < player.y + player.height &&
      e.y + 30 > player.y
    ) {
      enemies.splice(ei, 1);
      player.lives -= 1;
      if (player.lives <= 0) {
        alert("Game Over!");
        document.location.reload();
      }
    }
  });
}

function nextWave() {
  if (wave >= 100) return;
  wave++;
  spawnEnemies();
}

function spawnEnemies() {
  enemies = [];
  const count = getEnemyCountForWave(wave);
  for (let i = 0; i < count; i++) {
    const x = Math.random() * (canvas.width - 30);
    enemies.push({ x, y: Math.random() * -200 });
  }
}

setInterval(updateGame, 30);
spawnEnemies();

// Mobile friendly controls
let touchStartX = null;
document.addEventListener('touchstart', e => {
  touchStartX = e.touches[0].clientX;
});

document.addEventListener('touchmove', e => {
  if (!touchStartX) return;
  let touchX = e.touches[0].clientX;
  let dx = touchX - touchStartX;
  player.x += dx * 0.1;
  touchStartX = touchX;
});

document.addEventListener('touchend', () => {
  bullets.push({ x: player.x + player.width / 2 - 2, y: player.y });
});
