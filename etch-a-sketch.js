/*This is a hidden message. */

let currentDimension = 0;
let dimension = null;
let color = null;
let brushOn = true;
let eraseOn = false;
let rainbowOn = false;

let matrix = [[]];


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
        fill();
    }
});

function createGrid(d) {
    matrix = Array.from({length: d}, () => Array(d).fill(0));
    currentDimension = d;
    const container = document.querySelector(".container");
    for (let i = 0; i < d; i++) {
        let j = 0;
        const row = document.createElement("div");
        row.classList.add("row");
        for (let j = 0; j < d; j++) {
            const block = document.createElement("div");
            block.addEventListener('mouseover', () => { if (brushOn && !eraseOn && !rainbowOn) { block.style.backgroundColor = color; matrix[j][i] = String(color);} 
            else if (brushOn && eraseOn) { block.style.backgroundColor = "white" } 
            else if (brushOn && rainbowOn) { block.style.backgroundColor = `rgb(${randomColor()})` } });
                                                        
            block.classList.add("block");
            row.appendChild(block);
        }
        
        container.appendChild(row);
    }
}


function deleteGrid() {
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
    deleteGrid();
    createGrid(dimension);
}

function fill(x,y) {


}

function main() {
    if (currentDimension > 0) {
        deleteGrid();
    }
    dimension = getDimension();
    color = setColor();
    createGrid(dimension);
}




