/*This is a hidden message. */

let currentDimension = 0;
let dimension = null;
let color = 'black';
let brushOn = true;
let eraseOn = false;
let rainbowOn = false;
let fillOn = false;
let matrix = [];
let blocks = [];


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

document.addEventListener('keydown', (event) => {
    if (event.key.toLowerCase() === "f" && !event.repeat) {
        fillOn = !fillOn;
    }
});

function createGrid(d) {
    console.log("Creategrid triggered!");
    currentDimension = d;
    matrix = Array.from({length: d}, () => Array(d).fill("white"));   // ADDED: fresh matrix every time a grid is built ("white" = blank)
    blocks = Array.from({length: d}, () => Array(d).fill(null));
    const container = document.querySelector(".container");
    for (let i = 0; i < d; i++) {
        const row = document.createElement("div");
        row.classList.add("row");
        for (let j = 0; j < d; j++) {
            const block = document.createElement("div");

            block.addEventListener('mouseover', () => { 
               if (!brushOn || fillOn) return;
                let newColor;
                if (eraseOn) newColor = "white";
                else if (rainbowOn) newColor = `rgb(${randomColor()})`;
                else newColor = color;
                matrix[i][j] = newColor;
                block.style.backgroundColor = newColor; 
            });

            block.addEventListener('click', () => { if (!fillOn) return; fill(i, j, eraseOn ? "white" : color);});    

            block.style.backgroundColor = matrix[i][j]; 
            block.classList.add("block");
            blocks[i][j] = block;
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

function getDimension() {
        dimension = prompt("Choose your grid dimension");
        dimension = Number(dimension);
        if (Number.isInteger(dimension) && dimension > 0 && dimension <= 100) {
            dimension = Number(dimension);
            if (dimension <= 100) {
                return dimension;
            }
        }
}

function setColor() {
while (true) {
let color = prompt("Choose your color");
if (color != null) {color.trim().toLowerCase();}
if (CSS.supports("color", color)) {
 return color;
  }
 }
 
}

function clearGrid() {
    console.log("clearGrid triggered!");
    deleteGrid();
    createGrid(dimension);
}


function fill (r, c, newColor) {
    // function fills all blocks with this color
    const target = matrix[r][c];
    // Function stops if selected block is already colored.
    if (target === newColor) return;
    // store row and column in array
    const stack = [[r,c]];
    // while array isnt empty
    while (stack.length > 0) {
        // set row and col to newest value in array
        const [row, col] = stack.pop();
        // check if row and col are within canvas boundary
        if (row < 0 || row >= currentDimension || col < 0 || col >= currentDimension) continue;
        // check that block at [row, col] isnt already painted
        if (matrix[row][col] !== target) continue;
        // set data block for [row[col] to new color
        matrix[row][col] = newColor;
        // Set block at [row][col] to new color
        blocks[row][col].style.backgroundColor = newColor;
        //Add neighboring block coordinates to checklist
        stack.push([row - 1, col], [row + 1, col], [row, col - 1], [row, col + 1]);
    }
}
// REMOVED: updateGrid(). It referenced an undefined `d`, called clearGrid() (which wipes the grid), and is no longer needed
// because fill() updates the blocks directly.

function updateGrid() {
    console.log("Update grid function triggered!");
    clearGrid();
    const container = document.querySelector(".container");
    for (let i = 0; i < d; i++) {
        const row = document.createElement("div");
        row.classList.add("row");
        for (let j = 0; j < d; j++) {
            const block = document.createElement("div");
            block.style.backgroundColor = matrix[i][j];  
            block.classList.add("block");
            row.appendChild(block);
        }
        container.appendChild(row);
    }
}

function main() {
    if (currentDimension > 0) {
        deleteGrid();
    }
    dimension = getDimension();
    color = setColor();
    createGrid(dimension);

}




