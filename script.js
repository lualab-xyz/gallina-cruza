const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

const GRID = 40;
const PLAYER_SIZE = 32;
const START_X = canvas.width / 2 - PLAYER_SIZE / 2;
const START_Y = canvas.height - PLAYER_SIZE - GRID;

const state = {
  level: 1,
  lanes: [],
  player: { x: START_X, y: START_Y, size: PLAYER_SIZE },
  keys: new Set(),
  running: true,
};

class Lane {
  constructor(y, direction, speed, count) {
    this.y = y;
    this.direction = direction;
    this.speed = speed;
    this.count = count;
    this.vehicles = this.createVehicles();
  }

  createVehicles() {
    const vehicles = [];
    const spacing = canvas.width / this.count;
    for (let i = 0; i < this.count; i++) {
      const length = GRID * (Math.random() > 0.5 ? 1.5 : 2.5);
      const x = this.direction > 0 ? i * spacing : canvas.width - i * spacing;
      vehicles.push({ x, length });
    }
    return vehicles;
  }

  draw() {
    ctx.fillStyle = '#2f2f2f';
    ctx.fillRect(0, this.y, canvas.width, GRID - 10);
    ctx.fillStyle = '#efefef';
    this.vehicles.forEach(vehicle => {
      ctx.fillStyle = this.direction > 0 ? '#f7615f' : '#65c3ba';
      ctx.fillRect(vehicle.x, this.y + 5, vehicle.length, GRID - 20);
    });
  }

  update(delta) {
    this.vehicles.forEach(vehicle => {
      vehicle.x += this.speed * this.direction * delta;
      if (this.direction > 0 && vehicle.x > canvas.width) {
        vehicle.x = -vehicle.length;
      }
      if (this.direction < 0 && vehicle.x + vehicle.length < 0) {
        vehicle.x = canvas.width;
      }
    });
  }
}

function buildLanes(level) {
  const lanes = [];
  const baseCount = 3;
  const laneCount = baseCount + level;
  for (let i = 0; i < laneCount; i++) {
    const y = GRID + i * GRID;
    const direction = i % 2 === 0 ? 1 : -1;
    const speed = 0.05 + level * 0.01 + Math.random() * 0.02;
    const count = 3 + Math.floor(level / 2) + (i % 2);
    lanes.push(new Lane(y, direction, speed, count));
  }
  state.lanes = lanes;
}

function resetPlayer() {
  state.player.x = START_X;
  state.player.y = START_Y;
}

function drawPlayer() {
  ctx.fillStyle = '#f7c947';
  ctx.beginPath();
  ctx.arc(
    state.player.x + state.player.size / 2,
    state.player.y + state.player.size / 2,
    state.player.size / 2,
    0,
    Math.PI * 2
  );
  ctx.fill();
}

function movePlayer(dx, dy) {
  state.player.x = Math.min(canvas.width - state.player.size, Math.max(0, state.player.x + dx));
  state.player.y = Math.min(canvas.height - state.player.size, Math.max(0, state.player.y + dy));
}

function update(dt) {
  state.lanes.forEach(lane => lane.update(dt));
  const playerRect = {
    x: state.player.x + 8,
    y: state.player.y + 8,
    size: state.player.size - 16,
  };
  const collided = state.lanes.some(lane =>
    lane.vehicles.some(v =>
      playerRect.x < v.x + v.length &&
      playerRect.x + playerRect.size > v.x &&
      playerRect.y < lane.y + GRID - 10 &&
      playerRect.y + playerRect.size > lane.y
    )
  );
  if (collided) {
    resetPlayer();
  }
  if (state.player.y <= GRID) {
    state.level += 1;
    document.getElementById('level').textContent = state.level;
    buildLanes(state.level);
    resetPlayer();
  }
}

function drawRoad() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = '#111';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  state.lanes.forEach(lane => lane.draw());
}

let lastTime = 0;
function loop(timestamp) {
  const delta = timestamp - lastTime;
  lastTime = timestamp;
  handleInput();
  update(delta);
  drawRoad();
  drawPlayer();
  if (state.running) {
    requestAnimationFrame(loop);
  }
}

function handleInput() {
  const move = GRID;
  if (state.keys.has('ArrowUp')) movePlayer(0, -move);
  if (state.keys.has('ArrowDown')) movePlayer(0, move);
  if (state.keys.has('ArrowLeft')) movePlayer(-move, 0);
  if (state.keys.has('ArrowRight')) movePlayer(move, 0);
}

document.addEventListener('keydown', e => {
  state.keys.add(e.key);
});
document.addEventListener('keyup', e => {
  state.keys.delete(e.key);
});

document.querySelectorAll('[data-direction]').forEach(button => {
  button.addEventListener('pointerdown', () => {
    const dir = button.dataset.direction;
    const move = GRID;
    if (dir === 'up') movePlayer(0, -move);
    if (dir === 'down') movePlayer(0, move);
    if (dir === 'left') movePlayer(-move, 0);
    if (dir === 'right') movePlayer(move, 0);
  });
});

buildLanes(state.level);
loop(0);
