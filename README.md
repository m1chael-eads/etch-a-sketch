# Etch-a-Sketch

A browser-based pixel drawing app built with plain HTML, CSS, and JavaScript. You choose a grid size and a color, then paint by moving the pointer over the cells — much like drawing on a digital Etch-a-Sketch. It includes a set of painting tools (brush, eraser, fill, rainbow, adjustable brush size), a live tool-status dashboard, and the ability to save drawings as PNG images and load them back later.

## How It Works

The app renders a square grid of `div` cells using CSS Flexbox, with one `.row` per row of cells. Internally, two 2D arrays track the canvas:

- `matrix` stores a canonical color string for every cell (`#ffffff` means blank). All colors are normalized through `normalizeColor()` before being stored, so equivalent colors from the picker, rainbow mode, loaded images, and the eraser compare reliably.
- `blocks` stores a reference to each cell's DOM element so painting can update the page immediately.

Moving the mouse over a cell triggers a `mouseover` handler that paints the hovered cell (and its neighbors when the brush is larger than 1) according to the active tool and color. Every paint operation updates all three representations in sync: the `matrix` data, the visible DOM cell's background color, and a hidden offscreen `<canvas>` where each grid cell corresponds to a 20×20 pixel square. That hidden canvas is what makes PNG export and reload possible.

Flood fill uses an iterative stack-based search from the clicked cell, spreading to orthogonally adjacent cells that share the same normalized color. Saved PNGs are square images sized `dimension × 20` pixels; loading a PNG validates that format, samples the center pixel of each 20×20 cell, converts it into a normalized color, and rebuilds the grid from that data.

There are no dependencies or build tools — open `index.html` in a browser to run it.

## Features

### Starting and Managing the Grid
- **Start Drawing** — prompts for a grid dimension (an integer from 1 to 100) and creates the blank grid. Brush color starts as black.
- **Color selection** — pick any color with the browser's color picker using `C` or the color swatch button; the dashboard swatch and toolbar button update to preview it.
- **Clear Grid** — wipes the canvas back to all-blank cells while keeping the current grid dimension.
- **Responsive grid layout** — cells flex to fill the available viewport area.

### Drawing Tools
- **Hover-to-paint brush** — painting happens as you move the pointer across cells; the brush starts enabled.
- **Lift / place brush (`L`)** — toggle the brush on and off without switching tools, so you can move the pointer across the canvas without drawing.
- **Change color (`C` or color swatch button)** — pick a new brush color at any time.
- **Adjustable brush size (`S` or brush button)** — cycles through sizes 1, 2, and 3 to paint a 1×1, 2×2, or 3×3 square of cells at once.
- **Rainbow mode (`R` or 🌈 button)** — each painted cell gets a random RGB color instead of the selected color.
- **Erase mode (`E` or 🧽 button)** — paints blank cells; the active tool is highlighted in the toolbar, and erasing also works with the fill tool (filling a region with the blank color).
- **Flood fill (`F` or 🪣 button)** — click any cell to fill the entire connected region of the same normalized color with the current color (or the blank color if erase mode is on). While fill mode is active, hover painting is suspended.

### Tool Status Dashboard
- Live readouts for **Brush** (On/Off), **Rainbow** (On/Off), **Erase** (On/Off), **Fill** (On/Off), and **Brush Size** (1–3), plus a **Color** swatch showing the current brush color.

### Saving and Loading
- **Save Image** — downloads the current drawing as `my-drawing.png` using the offscreen canvas (20 pixels per grid cell).
- **Load Image** — select a PNG previously saved by the app to restore it onto the grid; the app checks that the image is square, built from 20-pixel cells, and within the 1–100 cell dimension limit, and alerts you if the file doesn't match.

### Keyboard Shortcuts

| Key | Action |
| --- | --- |
| `L` | Lift / place the brush |
| `C` | Change brush color |
| `S` | Cycle brush size (1 → 2 → 3 → 1) |
| `R` | Toggle rainbow mode |
| `E` | Toggle erase mode |
| `F` | Toggle fill mode |

Shortcuts are ignored when `Ctrl`, `Cmd`, or `Alt` is held and while typing in form fields.

## Ideas for How It Can Be Used

- **Pixel art and sprites** — choose a 16×16 or 32×32 grid to draw game sprites, icons, or small avatars, then export them as PNGs.
- **Freeform doodling and relaxation** — use rainbow mode and a large brush for colorful, low-effort sketches.
- **Patterns and design mockups** — make tile patterns, cross-stitch or knitting charts, quilt blocks, or simple floor plans where each cell represents one unit.
- **Save-and-continue workflow** — export a work in progress, reload it in a new session, and keep drawing without losing your progress.
- **Learning project** — a compact, readable example of DOM-generated grids, mouse-event painting, 2D array state, iterative flood fill, and HTML canvas export/import for experimenting with or extending.

## Running Locally

Clone or download the project files (`index.html`, `styles.css`, `etch-a-sketch.js`) into the same directory and open `index.html` in any modern web browser. Click **Start Drawing** to begin.

> **Note:** Drawing relies on `mouseover` events, so a mouse or trackpad is needed; touch input is not supported. Loaded images should be PNGs exported by this app so that their 20-pixel-per-cell layout matches the grid.
