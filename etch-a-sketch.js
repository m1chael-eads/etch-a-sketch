/*This is a hidden message. */

let currentDimension = 0;

function createGrid(d) {
    color = setColor();
    currentDimension = d;
    const container = document.querySelector(".container");
    for (i = 0; i < d; i++) {
        j = 0;
        const row = document.createElement("div");
        row.classList.add("row");
        while (j < d) {
            const block = document.createElement("div");
            block.addEventListener('mouseover', () => {block.style.backgroundColor = color});
            block.classList.add("block");
            row.appendChild(block);
            j++;
            console.log(j);
        }
        container.appendChild(row);
        console.log(i);
    }
    document.appendChild(container);
}

function deleteGrid() {
    const container = document.querySelector(".container");
    for(i = 0; i < currentDimension; i++) {
        const row = document.querySelector(".row");
        j = 0;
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
    while (true) {
        let dimension = prompt("Choose your grid dimension");
        if (typeof num) {
            dimension = Number(dimension);
            if (dimension <= 100) {
                return dimension;
            }
        }
    }
}

function setColor() {
while (true) {
let color = prompt("Choose your color").trim().toLowerCase();
if (CSS.supports("color", color)) {
 return color;
  }
 }
 
}

function main() {
    if (currentDimension > 0) {
        deleteGrid();
    }
    dimension = getDimension();
    createGrid(dimension);
}



