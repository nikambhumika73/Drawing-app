const canvas = document.getElementById("canvas");
const ctx = canvas.getContext("2d");

canvas.width = 950;
canvas.height = 450;

let tool = "brush";
let drawing = false;
let startX, startY;
let currentColor = "#000000";
let brushWidth = 4;
let fillShape = false;

// Tool buttons
document.querySelectorAll("[data-tool]").forEach(btn => {
    btn.addEventListener("click", () => {
        document.querySelectorAll("[data-tool]").forEach(b => b.classList.remove("active"));
        btn.classList.add("active");
        tool = btn.dataset.tool;
    });
});

// Color picker
document.getElementById("colorPicker").addEventListener("change", e => {
    currentColor = e.target.value;
});

// Brush size
document.getElementById("brushSize").addEventListener("change", e => {
    brushWidth = e.target.value;
});

// Fill shape toggle
document.getElementById("fillShape").addEventListener("change", e => {
    fillShape = e.target.checked;
});

// Mouse events
canvas.addEventListener("mousedown", e => {
    drawing = true;
    startX = e.offsetX;
    startY = e.offsetY;
    ctx.beginPath();
    ctx.moveTo(startX, startY);
});

canvas.addEventListener("mousemove", e => {
    if (!drawing) return;

    if (tool === "brush") {
        ctx.strokeStyle = currentColor;
        ctx.lineWidth = brushWidth;
        ctx.lineCap = "round";
        ctx.lineTo(e.offsetX, e.offsetY);
        ctx.stroke();
    }
});

canvas.addEventListener("mouseup", e => {
    if (!drawing) return;
    drawing = false;
    drawShape(e);
});

// Paint bucket click
canvas.addEventListener("click", e => {
    if (tool === "fill") {
        floodFill(e.offsetX, e.offsetY, hexToRgb(currentColor));
    }
});

// Draw shapes
function drawShape(e) {
    ctx.strokeStyle = currentColor;
    ctx.fillStyle = currentColor;
    ctx.lineWidth = brushWidth;

    const w = e.offsetX - startX;
    const h = e.offsetY - startY;

    ctx.beginPath();

    if (tool === "line") {
        ctx.moveTo(startX, startY);
        ctx.lineTo(e.offsetX, e.offsetY);
        ctx.stroke();
    }

    if (tool === "rect") {
        fillShape ? ctx.fillRect(startX, startY, w, h)
                  : ctx.strokeRect(startX, startY, w, h);
    }

    if (tool === "circle") {
        const r = Math.sqrt(w*w + h*h);
        ctx.arc(startX, startY, r, 0, Math.PI * 2);
        fillShape ? ctx.fill() : ctx.stroke();
    }
}

// Eraser
function setEraser() {
    currentColor = "#ffffff";
}

// Clear
function clearCanvas() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
}

// Save
function saveImage() {
    const link = document.createElement("a");
    link.download = "drawing.png";
    link.href = canvas.toDataURL();
    link.click();
}

// -------- Paint Bucket --------
function floodFill(x, y, fillColor) {
    const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
    const data = imageData.data;
    const stack = [[x, y]];

    const index = (y * canvas.width + x) * 4;
    const target = data.slice(index, index + 4);

    if (colorsMatch(target, [...fillColor, 255])) return;

    while (stack.length) {
        const [cx, cy] = stack.pop();
        const i = (cy * canvas.width + cx) * 4;

        if (!colorsMatch(data.slice(i, i + 4), target)) continue;

        data[i] = fillColor[0];
        data[i + 1] = fillColor[1];
        data[i + 2] = fillColor[2];
        data[i + 3] = 255;

        if (cx > 0) stack.push([cx - 1, cy]);
        if (cx < canvas.width - 1) stack.push([cx + 1, cy]);
        if (cy > 0) stack.push([cx, cy - 1]);
        if (cy < canvas.height - 1) stack.push([cx, cy + 1]);
    }

    ctx.putImageData(imageData, 0, 0);
}

function colorsMatch(a, b) {
    return a[0] === b[0] && a[1] === b[1] &&
           a[2] === b[2] && a[3] === b[3];
}

function hexToRgb(hex) {
    const num = parseInt(hex.slice(1), 16);
    return [(num >> 16) & 255, (num >> 8) & 255, num & 255];
}
