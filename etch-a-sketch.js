
// Converts any valid CSS color into one canonical format for storage and comparison.
const colorNormalizer = document.createElement("canvas").getContext("2d");

let currentDimension = 0;
let dimension = null;
let color = normalizeColor("black");
let brushOn = true;
let eraseOn = false;
let rainbowOn = false;
let fillOn = false;
let brushSize = 1;
let matrix = [];
let blocks = [];


const PIXEL_SIZE = 20;

//ADDED: Records state of grid with the purpose of being saved by user as downloadable image.
const canvas = document.createElement("canvas");
canvas.width = 250;
canvas.height = 250;
const ctx = canvas.getContext("2d");

const BLANK_COLOR = normalizeColor("white");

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
    if (event.key.toLowerCase() === "c" && !event.repeat) toggleColor();
});
document.getElementById('colorButton').addEventListener('click', toggleColor);

//Erase handler.
document.addEventListener('keydown', (event) => {
    if (event.key.toLowerCase() === "e" && !event.repeat) toggleErase();
});
document.getElementById('eraseButton').addEventListener('click', toggleErase);

//Rainbow mode handler.
document.addEventListener('keydown', (event) => {
    if (event.key.toLowerCase() === "r" && !event.repeat) toggleRainbow();
});
document.getElementById('rainbowButton').addEventListener('click', toggleRainbow);

//Fill tool handler.
document.addEventListener('keydown', (event) => {
    if (event.key.toLowerCase() === "f" && !event.repeat) toggleFill(); 
});
document.getElementById('fillButton').addEventListener('click', toggleFill);

//ADDED:Brush size handler
document.addEventListener('keydown', (event) => {
    if (event.key.toLowerCase() === "s" && !event.repeat) toggleBrushSize();
});
document.getElementById('brushButton').addEventListener('click', toggleBrushSize);

//ADDED: Reference to color wheel on DOM.
const colorPicker = document.getElementById('colorPicker');

//ADDED: Updates brush color to one selected on wheel
colorPicker.addEventListener('change', () => {
    applyColor(colorPicker.value);
});

const loadButton = document.getElementById("loadButton");
loadButton.addEventListener("click", () => {
    imageInput.click();
});

const imageInput = document.getElementById("imageInput");
imageInput.addEventListener("change", () => {
    const file = imageInput.files[0];
    imageInput.value = "";
    if (file) loadImageFile(file);
    
});


// Converts any valid CSS color into one canonical format for storage and comparison.
function normalizeColor(value) {
    if (typeof value !== "string" || !CSS.supports("color", value)) return null;
    colorNormalizer.fillStyle = "#000000";
    colorNormalizer.fillStyle = value;
    return colorNormalizer.fillStyle;
}

function toggleRainbow() {
    rainbowOn = !rainbowOn;
    document.getElementById('rainbowData').textContent = rainbowOn ? 'Rainbow: On' : 'Rainbow: Off';
    document.getElementById('rainbowButton').classList.toggle('active', rainbowOn);
}

function toggleBrushSize() {
     if (brushSize < 3) {
            brushSize++;
        }
        else brushSize = 1;
        document.getElementById("brushSizeData").textContent = "Brush size: " + String(brushSize);
        document.getElementById("brushButton").textContent = String(brushSize);
}

//ADDED: Sets value of color picker to 'color' and toggles event listener. 
function toggleColor() {
    // Seed the picker with the current brush color (always canonical from normalizeColor)
    colorPicker.value = color;
    colorPicker.click();
}
function toggleFill() {
    fillOn = !fillOn;
    document.getElementById('fillData').textContent = fillOn ? 'Fill: On' : 'Fill: Off';
    document.getElementById('fillButton').classList.toggle('active', fillOn);
}

function toggleErase() {
    eraseOn = !eraseOn;
    document.getElementById('eraseData').textContent = eraseOn ? 'Erase: On' : 'Erase: Off';
    document.getElementById('eraseButton').classList.toggle('active', eraseOn);
}

//Creates a grid of div blocks of dimension 'd'. Updates matrix so that it corresponds with the color 
//value of each block. Updates blocks to reference actual block elements. Handles user interactions. 
function createGrid(d, startMatrix) {
    matrix = startMatrix || Array.from({length: d}, () => Array(d).fill(BLANK_COLOR));   // Fresh data every time a grid is built (blank)
    blocks = Array.from({length: d}, () => Array(d).fill(null)); 
    
    canvas.width = d * PIXEL_SIZE;
    canvas.height = d * PIXEL_SIZE;
    // Clear block table.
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
                if (eraseOn) newColor = BLANK_COLOR;
                else if (rainbowOn) newColor = `rgb(${randomColor()})`;
                else newColor = color;
                //Change hovered block's color value in data
                //ADDED: 
                paintBrush(i,j,newColor);
            });

            //ADDED: Paint empty cells on downloadable image white.
            ctx.fillStyle = matrix[i][j];
            ctx.fillRect(j * PIXEL_SIZE, i * PIXEL_SIZE, PIXEL_SIZE, PIXEL_SIZE);

            //Block behavior on click.
            block.addEventListener('click', () => { if (!fillOn) return; fill(i, j, eraseOn ? BLANK_COLOR : color);});    

            //Update data to match color of blocks.
            block.style.backgroundColor = matrix[i][j]; 
            block.classList.add("block");

            //Reference block in array indexed at blocks coordinates. 
            blocks[i][j] = block;
            row.appendChild(block);
        }
        
        container.appendChild(row);
    }
    console.log(matrix);
}

//Erase handler.

//ADDED: Paints a cell at a given (r, c) a color(newColor).
function paintCell(r, c, newColor) {
    // Skip cells that fall outside the grid
    if (r < 0 || r >= dimension || c < 0 || c >= dimension) return;

    newColor = normalizeColor(newColor);
    if (!newColor) return;

    matrix[r][c] = newColor;
    blocks[r][c].style.backgroundColor = newColor;

    ctx.fillStyle = newColor;
    ctx.fillRect(c * PIXEL_SIZE, r * PIXEL_SIZE, PIXEL_SIZE, PIXEL_SIZE);
}

//ADDED: Paints cells in accordance with the users brushSize.
function paintBrush(i, j, newColor) {
    const offset = Math.floor((brushSize - 1) / 2);
    const start = -offset;
    const end = start + brushSize - 1;

    for (let di = start; di <= end; di++) {
        for (let dj = start; dj <= end; dj++) {
            paintCell(i + di, j + dj, newColor);
        }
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
    return [Math.floor(Math.random() * 256), Math.floor(Math.random() * 256), Math.floor(Math.random() * 256)];
}

//Prompts user to enter a number for their grid dimension and returns it.
//FIXED: Sets user prompt value to local variables 'input,value' instead of global 'dimension'. Has effect of fixing frozen canvas bug when user cancels prompt. 
//      Returns a number when a user inputs one and null otherwise.
function getDimension() {
    const input = prompt("Choose your grid dimension");
    if (input === null) return null;

    const value = Number(input);
    if (Number.isInteger(value) && value > 0 && value <= 100) {
        return value;
    }
    return null;
}

//ADDED: Updates users brush color value, sets button background and swatch to newColor.
function applyColor(newColor) {
    const normalized = normalizeColor(newColor);
    if (!normalized) return;
    color = normalized;
    document.getElementById('colorData').style.backgroundColor = normalized;
    document.getElementById('colorButton').style.backgroundColor = normalized;
}
applyColor(color);

//deletes current grid and creates a new empty grid with the same dimension. 
function clearGrid() {
    deleteGrid();
    createGrid(dimension);
}

//Fills unpainted region with selected color.
function fill(r, c, newColor) {
    newColor = normalizeColor(newColor);
    if (!newColor) return;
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
        //ADDED:
        paintCell(row,col,newColor);
        //Add neighboring block coordinates to checklist
        stack.push([row - 1, col], [row + 1, col], [row, col - 1], [row, col + 1]);
    }
}

//Coverts canvas to a link and downloads it as an image file.
function save() {
    if (matrix.length === 0) return;
    const image = canvas.toDataURL();
    const link = document.createElement("a");
    link.href = image;
    link.download = "my-drawing.png";
    link.click();
}

// Converts one pixel's RGBA values to a color string for the matrix
function rgbaToColor(r, g, b, a) {
    if (a === 0) return BLANK_COLOR;                          // transparent pixel = blank cell
    if (r === 255 && g === 255 && b === 255) return BLANK_COLOR;
    return normalizeColor(`rgb(${r},${g},${b})`) || BLANK_COLOR;
}

function loadImageFile(file) {
   if (file.type !== "image/png") {
        alert("Please choose a PNG image.");
        return;
    }

    const url = URL.createObjectURL(file);   // temporary address for the file
    const img = new Image();

    img.onload = () => {
        URL.revokeObjectURL(url);            // free the temporary address

        // FIXED: was img.naturalWidth / pixelSize. pixelSize was undefined on a fresh page (NaN, so every
        // file was rejected) and, because it depended on the grid size at save time, couldn't be known on load.
        const size = img.naturalWidth / PIXEL_SIZE;
        if (img.naturalWidth !== img.naturalHeight || !Number.isInteger(size) || size < 1 || size > 100) {
            alert("This image doesn't look like one saved by this app.");
            return;
        }

        // Draw the image on an offscreen canvas and read its pixels
        // FIXED: renamed so these no longer shadow the global canvas and ctx (it worked, but was confusing)
        const tmpCanvas = document.createElement("canvas");
        tmpCanvas.width = img.naturalWidth;
        tmpCanvas.height = img.naturalHeight;
        const tmpCtx = tmpCanvas.getContext("2d");
        tmpCtx.drawImage(img, 0, 0);
        const data = tmpCtx.getImageData(0, 0, tmpCanvas.width, tmpCanvas.height).data;

        // Sample the center pixel of every cell
        const loaded = Array.from({ length: size }, (_, row) =>
            Array.from({ length: size }, (_, col) => {
                const x = col * PIXEL_SIZE + Math.floor(PIXEL_SIZE / 2);
                const y = row * PIXEL_SIZE + Math.floor(PIXEL_SIZE / 2);
                const i = (y * tmpCanvas.width + x) * 4;       // 4 values per pixel: R, G, B, A
                return rgbaToColor(data[i], data[i + 1], data[i + 2], data[i + 3]);
            })
        );

        // Replace the current grid with the loaded one
        document.querySelector(".container").replaceChildren();
        dimension = size;
        createGrid(size, loaded);
    };

    img.onerror = () => {
        URL.revokeObjectURL(url);
        alert("That file couldn't be read as an image.");
    };

    img.src = url;
}

 //FIXED: global variable dimension only gets set AFTER input validation. Has effect of fixing dissapearing grid bug
//       when user cancels dimension prompt. Changes only get made when a user enters a valid input. 
function main() {
    const newDimension = getDimension();
    if (newDimension === null) return;
    document.querySelector(".container").replaceChildren();
    dimension = newDimension;
    createGrid(dimension);
}