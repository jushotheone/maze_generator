const canvas = document.getElementById("maze");
const ctx = canvas.getContext("2d");

// Grid settings
let rows = 20;
let cols = 20;
const canvasSize = 500; // fixed canvas size for all mazes
canvas.width = canvas.height = canvasSize;
let cellSize = canvasSize / rows; // dynamic cell size

// Cell class
class Cell {
  constructor(x, y) {
    this.x = x;
    this.y = y;
    this.visited = false;
    this.walls = { top: true, right: true, bottom: true, left: true };
  }

  draw() {
    const x = this.x * cellSize;
    const y = this.y * cellSize;
    ctx.strokeStyle = "white";
    ctx.lineWidth = 2;

    if (this.walls.top)    drawLine(x, y, x + cellSize, y);
    if (this.walls.right)  drawLine(x + cellSize, y, x + cellSize, y + cellSize);
    if (this.walls.bottom) drawLine(x, y + cellSize, x + cellSize, y + cellSize);
    if (this.walls.left)   drawLine(x, y, x, y + cellSize);
  }
}

// Helper: draw line
function drawLine(x1, y1, x2, y2) {
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.stroke();
}

// Build grid
const grid = [];
for (let y = 0; y < rows; y++) {
  for (let x = 0; x < cols; x++) {
    grid.push(new Cell(x, y));
  }
}

// Draw initial grid
grid.forEach(cell => cell.draw());

// After drawing grid
ctx.fillStyle = "green";
ctx.fillRect(0, 0, cellSize, cellSize);
ctx.fillStyle = "red";
ctx.fillRect((cols - 1) * cellSize, (rows - 1) * cellSize, cellSize, cellSize);

let current;
const stack = [];

// Start with the first cell
current = grid[0];

// Helper: convert x,y into grid index
function index(x, y) {
  if (x < 0 || y < 0 || x >= cols || y >= rows) return -1;
  return x + y * cols;
}

// Method: get random unvisited neighbor
Cell.prototype.checkNeighbors = function() {
  let neighbors = [];

  let top    = grid[index(this.x, this.y - 1)];
  let right  = grid[index(this.x + 1, this.y)];
  let bottom = grid[index(this.x, this.y + 1)];
  let left   = grid[index(this.x - 1, this.y)];

  if (top && !top.visited) neighbors.push(top);
  if (right && !right.visited) neighbors.push(right);
  if (bottom && !bottom.visited) neighbors.push(bottom);
  if (left && !left.visited) neighbors.push(left);

  if (neighbors.length > 0) {
    let r = Math.floor(Math.random() * neighbors.length);
    return neighbors[r];
  } else {
    return undefined;
  }
};

// Remove walls between two cells
function removeWalls(a, b) {
  let x = a.x - b.x;
  if (x === 1) {
    a.walls.left = false;
    b.walls.right = false;
  } else if (x === -1) {
    a.walls.right = false;
    b.walls.left = false;
  }
  let y = a.y - b.y;
  if (y === 1) {
    a.walls.top = false;
    b.walls.bottom = false;
  } else if (y === -1) {
    a.walls.bottom = false;
    b.walls.top = false;
  }
}

// Add speed control slider logic
const speedSlider = document.getElementById("speedSlider");
const speedValue = document.getElementById("speedValue");
let animationSpeed = 1; // Default speed multiplier

speedSlider.addEventListener("input", () => {
  animationSpeed = parseInt(speedSlider.value);
  speedValue.textContent = `${animationSpeed}×`;
});

// Main generation loop
function generateMaze() {
  ctx.fillStyle = "#111";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  grid.forEach(cell => cell.draw());

  // Run multiple carve steps each frame based on animationSpeed
  for (let i = 0; i < animationSpeed; i++) {
    if (stack.length === 0 && current.visited) return;

    current.visited = true;
    ctx.fillStyle = "lime"; 
    ctx.fillRect(current.x * cellSize, current.y * cellSize, cellSize, cellSize);
    current.draw(); // ✅ keep walls visible

    let next = current.checkNeighbors();
    if (next) {
      next.visited = true;
      stack.push(current);
      removeWalls(current, next);
      current = next;
    } else if (stack.length > 0) {
      current = stack.pop();
    }
  }

  requestAnimationFrame(generateMaze);
}

// Wire up button
document.getElementById("generateBtn").addEventListener("click", () => {
  // reset grid
  grid.forEach(c => {
    c.visited = false;
    c.walls = { top: true, right: true, bottom: true, left: true };
  });
  stack.length = 0;
  current = grid[0];
  generateMaze();
});

// Reset button
document.getElementById("resetBtn").addEventListener("click", () => {
  ctx.fillStyle = "#111";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  grid.forEach(c => {
    c.visited = false;
    c.walls = { top: true, right: true, bottom: true, left: true };
    c.draw();
  });
});

// Grid size slider
const sizeSlider = document.getElementById("sizeSlider");
const sizeValue = document.getElementById("sizeValue");

sizeSlider.addEventListener("input", () => {
  sizeValue.textContent = sizeSlider.value;
});

sizeSlider.addEventListener("change", () => {
  const newSize = parseInt(sizeSlider.value);
  rows = newSize;
  cols = newSize;
  cellSize = canvasSize / rows; // ✅ recalc cell size

  grid.length = 0;
  for (let y = 0; y < rows; y++) {
    for (let x = 0; x < cols; x++) {
      grid.push(new Cell(x, y));
    }
  }

  ctx.clearRect(0, 0, canvas.width, canvas.height); // Clear canvas before redrawing
  grid.forEach(c => c.draw());
  current = grid[0]; // reset current properly
});

// Theme selection
const themeSelect = document.getElementById("themeSelect");

themeSelect.addEventListener("change", () => {
  if (themeSelect.value === "neon") {
    document.body.style.background = "black";
    ctx.strokeStyle = "lime";
  } else {
    document.body.style.background = "#111";
    ctx.strokeStyle = "white";
  }
  grid.forEach(c => c.draw());
});

// Solver using BFS
function solveMaze() {
  // Reset drawing
  ctx.fillStyle = "#111";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  grid.forEach(cell => cell.draw());

  let start = grid[0];
  let end = grid[grid.length - 1];

  let queue = [[start]];
  let visited = new Set([start]);

  function animate() {
    if (queue.length === 0) return; // no solution (shouldn't happen in perfect maze)

    let path = queue.shift();
    let current = path[path.length - 1];

    // Highlight visited
    ctx.fillStyle = "rgba(0, 0, 255, 0.3)";
    ctx.fillRect(current.x * cellSize, current.y * cellSize, cellSize, cellSize);
    current.draw(); // ✅ redraw walls

    if (current === end) {
      // Draw final path
      for (let c of path) {
        ctx.fillStyle = "gold";
        ctx.fillRect(c.x * cellSize, c.y * cellSize, cellSize, cellSize);
        c.draw(); // ✅ redraw walls
      }
      return; // finished
    }

    // Explore neighbors
    let neighbors = [];
    let { top, right, bottom, left } = current.walls;

    // Only move if wall is open
    if (!top) neighbors.push(grid[index(current.x, current.y - 1)]);
    if (!right) neighbors.push(grid[index(current.x + 1, current.y)]);
    if (!bottom) neighbors.push(grid[index(current.x, current.y + 1)]);
    if (!left) neighbors.push(grid[index(current.x - 1, current.y)]);

    for (let n of neighbors) {
      if (n && !visited.has(n)) {
        visited.add(n);
        queue.push([...path, n]);
      }
    }

    requestAnimationFrame(animate);
  }

  animate();
}

// Wire up Solve button
document.getElementById("solveBtn").addEventListener("click", () => {
  solveMaze();
});