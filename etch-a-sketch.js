
let currentDimension = 0;
let dimension = null;
let color = 'black';
let brushOn = true;
let eraseOn = false;
let rainbowOn = false;
let fillOn = false;
let matrix = [];
let blocks = [];
let pixelSize;

//ADDED: Records state of grid with the purpose of being saved by user as downloadable image.
const canvas = document.createElement("canvas");
canvas.width = 250;
canvas.height = 250;
const ctx = canvas.getContext("2d");

//Brush lift handler.
document.addEventListener('keydown', (event) => {
    if (event.key.toLowerCase() === "l" && !event.repeat) {
        brushOn = !brushOn;
        if (brushOn) document.getElementById('brushData').textContent = 'Brush: On';
        else document.getElementById('brushData').textContent = 'Brush: Off';
    }
});

//Color change handler.
document.addEventListener('keydown', (event) => {
    if (event.key.toLowerCase() === "c" && !event.repeat) {
        color = setColor();
        document.getElementById('colorData').style.backgroundColor = color;
    }
});

//Erase handler.
document.addEventListener('keydown', (event) => {
    if (event.key.toLowerCase() === "e" && !event.repeat) {
        eraseOn = !eraseOn;
        if (eraseOn) document.getElementById('eraseData').textContent = 'Erase: On';
        else document.getElementById('eraseData').textContent = 'Erase: Off';
    }
});

//Rainbow mode handler.
document.addEventListener('keydown', (event) => {
    if (event.key.toLowerCase() === "r" && !event.repeat) {
        rainbowOn = !rainbowOn;
        if (rainbowOn) document.getElementById('rainbowData').textContent = 'Rainbow: On';
        else document.getElementById('rainbowData').textContent = 'Rainbow: Off';
    }
});

//Fill tool handler.
document.addEventListener('keydown', (event) => {
    if (event.key.toLowerCase() === "f" && !event.repeat) {
        fillOn = !fillOn;
        if (fillOn) document.getElementById('fillData').textContent = 'Fill: On';
        else document.getElementById('fillData').textContent = 'Fill: Off';
    }
});

//Creates a grid of div blocks of dimension 'd'. Updates matrix so that it corresponds with the color 
//value of each block. Updates blocks to reference actual block elements. Handles user interactions. 
function createGrid(d) {
    matrix = Array.from({length: d}, () => Array(d).fill("white"));   // Fresh data every time a grid is built ("white" = blank)
    blocks = Array.from({length: d}, () => Array(d).fill(null));      // Clear block table.
    const container = document.querySelector(".container"); 

    // Iterates over every row
    for (let i = 0; i < d; i++) {

        // create a row
        const row = document.createElement("div");
        row.classList.add("row");

        // Iterates over every column
        for (let j = 0; j < d; j++) {

            // create a block
            const block = document.createElement("div");

            // Block behavior on hover.
            block.addEventListener('mouseover', () => { 
               if (!brushOn || fillOn) return;
                let newColor;
                if (eraseOn) newColor = "white";
                else if (rainbowOn) newColor = `rgb(${randomColor()})`;
                else newColor = color;
                matrix[i][j] = newColor;
                block.style.backgroundColor = newColor; 
                //ADDED: Paint pixels on canvas. 
                ctx.fillStyle = newColor;
                ctx.fillRect(j * pixelSize, i * pixelSize, pixelSize, pixelSize);
            });
            //ADDED: Paint empty cells on downloadable image white.
            ctx.fillStyle = 'white';
            ctx.fillRect(j * pixelSize, i * pixelSize, pixelSize, pixelSize);

            //Block behavior on click.
            block.addEventListener('click', () => { if (!fillOn) return; fill(i, j, eraseOn ? "white" : color);});    

            //Update data to match color of blocks.
            block.style.backgroundColor = matrix[i][j]; 
            block.classList.add("block");

            //Reference block in array indexed at blocks coordinates. 
            blocks[i][j] = block;
            row.appendChild(block);
        }
        
        container.appendChild(row);
    }
}

//Deletes grid by iterating over it and deleting each block. 
function deleteGrid() {
    const container = document.querySelector(".container");
    //Iterate over every row. 
    for(let i = 0; i < dimension; i++) {
        const row = document.querySelector(".row");
        //Iterate over every column. 
        let j = 0;
        while (j < dimension) {
            const block = document.querySelector(".block");
            row.removeChild(block);
            j++;
        }
        container.removeChild(row);
    }
}

//Returns array of 3 numbers that corresponds to rgb value of a random color. 
function randomColor() {
    return [(Math.random()*256).toFixed(),(Math.random()*256).toFixed(),(Math.random()*256).toFixed()].map(Number);
}

//Prompts user to enter a number which is set to 'dimension' and used to create a grid. 
function getDimension() {
        dimension = prompt("Choose your grid dimension");
        dimension = Number(dimension);
        if (Number.isInteger(dimension) && dimension > 0 && dimension <= 100) {
            dimension = Number(dimension);
            if (dimension <= 100) {
                //ADDED: scale pixelsize of downloadable image with grid dimension
                pixelSize = Math.floor(250/dimension);
                return dimension;
            }
        }
}

//Prompts user for a string to be used as a color value. Keeps reprompting until valid 
//input is entered. 
function setColor() {
while (true) {
let color = prompt("Choose your color");
if (color != null) {color.trim().toLowerCase();}
if (CSS.supports("color", color)) {
 document.getElementById('colorData').style.backgroundColor = color;
 return color;
  }
 }
 
}

//deletes current grid and creates a new empty grid with the same dimension. 
function clearGrid() {
    deleteGrid();
    createGrid(dimension);
}

//Fills unpainted region with selected color.
function fill(r, c, newColor) {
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
        if (row < 0 || row >= dimension || col < 0 || col >= dimension) continue;
        // check that block at [row, col] isnt already painted
        if (matrix[row][col] !== target) continue;
        // set data block for [row[col] to new color
        matrix[row][col] = newColor;
        // Set block at [row][col] to new color
        blocks[row][col].style.backgroundColor = newColor;
        //ADDED: Paint filled cells on downloadable image.
        ctx.fillStyle = newColor;
        ctx.fillRect(col * pixelSize, row * pixelSize, pixelSize, pixelSize);
        //Add neighboring block coordinates to checklist
        stack.push([row - 1, col], [row + 1, col], [row, col - 1], [row, col + 1]);
    }
}

//Coverts canvas to a link and downloads it as an image file.
function save() {
    const image = canvas.toDataURL();
    const link = document.createElement("a");
    link.href = image;
    link.download = "my-drawing.png";
    link.click();
}

//Playback function. Prompts player for dimension and color value and creates grid with given value. 
function main() {
    dimension = getDimension();
    color = setColor();
    createGrid(dimension);

}




