
//Converts any valid CSS color into one canonical format for storage and comparison.
const colorNormalizer = document.createElement("canvas").getContext("2d");

let dimension = null;
let color = normalizeColor("black");
let brushOn = true;
let eraseOn = false;
let rainbowOn = false;
let fillOn = false;
let brushSize = 1;
let matrix = [];
let blocks = [];
//ADDED: Global that tracks load state of the program, ensures that only most recent action is loaded.
let imageLoadToken = 0;

const PIXEL_SIZE = 20;

//Records state of grid with the purpose of being saved by user as downloadable image.
const canvas = document.createElement("canvas");
canvas.width = 250;
canvas.height = 250;
const ctx = canvas.getContext("2d");

//White as hex value
const BLANK_COLOR = normalizeColor("white");

//ADDED: Checks if user is using a keyboard shortcut or text area return true. Return false otherwise. 
function shouldIgnoreShortcut(event) {
    if (event.repeat || event.ctrlKey || event.metaKey || event.altKey) return true;

    const target = event.target;
    return target instanceof HTMLElement && (
        target.isContentEditable ||
        target.tagName === "INPUT" ||
        target.tagName === "TEXTAREA" ||
        target.tagName === "SELECT"
    );
}

function toggleBrushLift() {
    brushOn = !brushOn;
    document.getElementById('brushData').textContent = brushOn ? 'Brush: On' : 'Brush: Off';
}

//ADDED: Keyboard shortcuts under one central event listener. Does nothing when user uses keyboard shortcuts. 
//       Activates appropriate functions otherwise.
document.addEventListener('keydown', (event) => {
    if (shouldIgnoreShortcut(event)) return;

    const key = event.key.toLowerCase();
    if (key === "l") toggleBrushLift();
    else if (key === "c") toggleColor();
    else if (key === "e") toggleErase();
    else if (key === "r") toggleRainbow();
    else if (key === "f") toggleFill();
    else if (key === "s") toggleBrushSize();
});

//Toolbar button handlers.
document.getElementById('colorButton').addEventListener('click', toggleColor);
document.getElementById('eraseButton').addEventListener('click', toggleErase);
document.getElementById('rainbowButton').addEventListener('click', toggleRainbow);
document.getElementById('fillButton').addEventListener('click', toggleFill);
document.getElementById('brushButton').addEventListener('click', toggleBrushSize);

//Reference to color wheel on DOM.
const colorPicker = document.getElementById('colorPicker');

//Updates brush color to one selected on wheel
colorPicker.addEventListener('change', () => {
    applyColor(colorPicker.value);
});

//Triggers file picker on button click.
const loadButton = document.getElementById("loadButton");
loadButton.addEventListener("click", () => {
    imageInput.click();
});

//Get PNG file selected by user and pass into load function
const imageInput = document.getElementById("imageInput");
imageInput.addEventListener("change", () => {
    const file = imageInput.files[0];
    imageInput.value = "";
    if (file) loadImageFile(file);
    
});


//Converts any valid CSS color into one canonical format for storage and comparison.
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
        document.getElementById("brushSizeData").textContent = "Brush Size: " + String(brushSize);
        document.getElementById("brushButton").textContent = String(brushSize);
}

//Sets value of color picker to 'color' and toggles event listener. 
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
    dimension = d;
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

            //Paint empty cells on downloadable image white.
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
    
}



//Paints a cell at a given (r, c) a color(newColor).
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

//Paints cells in accordance with the users brushSize.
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

//Returns array of 3 numbers that corresponds to rgb value of a random color. 
function randomColor() {
    return [Math.floor(Math.random() * 256), Math.floor(Math.random() * 256), Math.floor(Math.random() * 256)];
}

//Prompts user to enter a number for their grid dimension and returns it. Returns null on cancel or invalid input.
function getDimension() {
    const input = prompt("Choose your grid dimension");
    if (input === null) return null;

    const value = Number(input);
    if (Number.isInteger(value) && value > 0 && value <= 100) {
        return value;
    }
    return null;
}



// Updates users brush color value, sets button background and swatch to newColor.
function applyColor(newColor) {
    //newColor is normalized before evaluating. 
    const normalized = normalizeColor(newColor);
    if (!normalized) return;
    color = normalized;
    document.getElementById('colorData').style.backgroundColor = normalized;
    document.getElementById('colorButton').style.backgroundColor = normalized;
}

//Initialize color button and swatch on startup
applyColor(color);

//deletes current grid and creates a new empty grid with the same dimension. 
function clearGrid() {
    if (dimension === null) return;
    //ADDED: Increment global token tracker. 
    imageLoadToken++;
    document.querySelector(".container").replaceChildren();
    createGrid(dimension);
}

//Fills unpainted region with selected color.
function fill(r, c, newColor) {
    //newColor is normalized before evaluating. 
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

// Converts one pixel's RGBA values to a color hex for the matrix
function rgbaToColor(r, g, b, a) {
    //Returns HEX value. 
    if (a === 0) return BLANK_COLOR;                          // transparent pixel = blank cell
    if (r === 255 && g === 255 && b === 255) return BLANK_COLOR;
    return normalizeColor(`rgb(${r},${g},${b})`) || BLANK_COLOR;
}

function loadImageFile(file) {
   if (file.type !== "image/png") {
        alert("Please choose a PNG image.");
        return;
    }
    //ADDED: Local token tracker. 
    const token = ++imageLoadToken;

    const url = URL.createObjectURL(file);   // temporary address for the file
    const img = new Image();

    img.onload = () => {
        URL.revokeObjectURL(url); 
        //FIXED:Images that take longer to load dont replace most recently selected image.           // free the temporary address
        if (token !== imageLoadToken) return;
        const size = img.naturalWidth / PIXEL_SIZE;
        if (img.naturalWidth !== img.naturalHeight || !Number.isInteger(size) || size < 1 || size > 100) {
            alert("This image doesn't look like one saved by this app.");
            return;
        }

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
        //FIXED:Images that take longer to load dont replace most recently selected image. 
        if (token !== imageLoadToken) return;
        alert("That file couldn't be read as an image.");
    };

    img.src = url;
}

 
//Receives dimension value from user and validates it. If valid, sets global 'dimension' to that value and creates grid of that size. 
//If input is invalid, does nothing.  
function main() {
    const newDimension = getDimension();
    if (newDimension === null) return;
    //ADDED:Increment load token. 
    imageLoadToken++;
    document.querySelector(".container").replaceChildren();
    dimension = newDimension;
    createGrid(dimension);
}