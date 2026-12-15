// LEGEND
//   // ADDED    = new line or block
//   // CHANGED  = line that existed but was modified
//   // REMOVED  = line or function deleted from your version (kept as a comment so you can see it)

let currentDimension = 0;
let dimension = null;
let color = "black";                 // CHANGED: was null; gives a sensible default (and a fallback if the color prompt is cancelled)
let brushOn = true;
let eraseOn = false;
let rainbowOn = false;
let fillOn = false;
let matrix = [];                     // CHANGED: was built from `dimension` while it was still null; createGrid now builds it
let blocks = [];                     // ADDED: 2D array of the block divs, so fill can update the screen without rebuilding the grid


document.addEventListener('keydown', (event) => {
    if (event.key.toLowerCase() === "l" && !event.repeat) {
        brushOn = !brushOn;
    }
});

document.addEventListener('keydown', (event) => {
    if (event.key.toLowerCase() === "c" && !event.repeat) {
        color = setColor();
    }
});

document.addEventListener('keydown', (event) => {
    if (event.key.toLowerCase() === "e" && !event.repeat) {
        eraseOn = !eraseOn;
    }
});

document.addEventListener('keydown', (event) => {
    if (event.key.toLowerCase() === "r" && !event.repeat) {
        rainbowOn = !rainbowOn;
    }
});

// ADDED: the 'f' key only switches fill mode on/off. The click listener on each block does the filling.
document.addEventListener('keydown', (event) => {
    if (event.key.toLowerCase() === "f" && !event.repeat) {
        fillOn = !fillOn;
    }
});


function createGrid(d) {
    console.log("Creategrid triggered!");
    currentDimension = d;
    matrix = Array.from({length: d}, () => Array(d).fill("white"));   // ADDED: fresh matrix every time a grid is built ("white" = blank)
    blocks = Array.from({length: d}, () => Array(d).fill(null));      // ADDED: fresh block table
    const container = document.querySelector(".container");
    for (let i = 0; i < d; i++) {
        const row = document.createElement("div");
        row.classList.add("row");
        for (let j = 0; j < d; j++) {
            const block = document.createElement("div");

            // CHANGED: rewritten as one handler. Behavior is the same, with these fixes:
            //   - does nothing while fill mode is on (so hovering doesn't paint on the way to a click)
            //   - the eraser now actually writes "white" into the matrix (before it was `== 0`, a comparison that did nothing)
            //   - rainbow no longer overwrites the global brush color
            block.addEventListener('mouseover', () => {
                if (!brushOn || fillOn) return;
                let newColor;
                if (eraseOn) newColor = "white";
                else if (rainbowOn) newColor = `rgb(${randomColor()})`;
                else newColor = color;
                matrix[i][j] = newColor;
                block.style.backgroundColor = newColor;
            });

            // CHANGED: was fill(i, j, matrix[i][j]). Now only runs in fill mode, and passes the brush color as the new color.
            block.addEventListener('click', () => {
                if (!fillOn) return;
                fill(i, j, eraseOn ? "white" : color);
            });

            block.style.backgroundColor = matrix[i][j];
            block.classList.add("block");
            blocks[i][j] = block;                  // ADDED: remember this block's element
            row.appendChild(block);
        }

        container.appendChild(row);
    }
}


function deleteGrid() {
    console.log("deleteGrid triggered!");
    const container = document.querySelector(".container");
    for(let i = 0; i < currentDimension; i++) {
        const row = document.querySelector(".row");
        let j = 0;
        while (j < currentDimension) {
            const block = document.querySelector(".block");
            row.removeChild(block);
            j++;
        }
        container.removeChild(row);
    }
    currentDimension = 0;
}

function randomColor() {
    return [(Math.random()*256).toFixed(),(Math.random()*256).toFixed(),(Math.random()*256).toFixed()].map(Number);
}

// CHANGED: keeps asking until the input is valid; returns null if the user clicks Cancel
function getDimension() {
    while (true) {
        const input = prompt("Choose your grid dimension (1-100)");
        if (input === null) return null;
        const d = Number(input);
        if (Number.isInteger(d) && d > 0 && d <= 100) {
            return d;
        }
    }
}

// CHANGED: the trimmed/lowercased text is now actually stored, and Cancel keeps the current color instead of looping forever
function setColor() {
    while (true) {
        const input = prompt("Choose your color");
        if (input === null) return color;
        const cleaned = input.trim().toLowerCase();
        if (CSS.supports("color", cleaned)) {
            return cleaned;
        }
    }
}

function clearGrid() {
    console.log("clearGrid triggered!");
    deleteGrid();
    createGrid(dimension);
}

// CHANGED: completely rewritten. Flood fill with a list of cells still to process.
function fill(r, c, newColor) {
    const target = matrix[r][c];             // the color of the clicked cell
    if (target === newColor) return;         // already that color: stop (prevents an infinite loop)

    const stack = [[r, c]];                  // cells waiting to be checked
    while (stack.length > 0) {
        const [row, col] = stack.pop();

        // skip anything outside the grid
        if (row < 0 || row >= currentDimension || col < 0 || col >= currentDimension) continue;
        // skip anything that isn't part of the region being filled
        if (matrix[row][col] !== target) continue;

        matrix[row][col] = newColor;                         // update the data...
        blocks[row][col].style.backgroundColor = newColor;   // ...and the screen

        // queue the four neighbors: up, down, left, right
        stack.push([row - 1, col], [row + 1, col], [row, col - 1], [row, col + 1]);
    }
}

// REMOVED: updateGrid(). It referenced an undefined `d`, called clearGrid() (which wipes the grid), and is no longer needed
// because fill() updates the blocks directly.

function main() {
    if (currentDimension > 0) {
        deleteGrid();
    }
    dimension = getDimension();
    if (dimension === null) return;          // ADDED: user cancelled the dimension prompt
    color = setColor();
    createGrid(dimension);

}
