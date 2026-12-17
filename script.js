// ── Element refs ──
const workspace         = document.querySelector("#workspace");
const finishButton      = document.querySelector("#finishButton");
const mirrorBtn         = document.querySelector("#mirrorBtn");
const rotateBtn         = document.querySelector("#rotateBtn");
const deleteBtn         = document.querySelector("#deleteBtn");
const navNext           = document.querySelector("#navNext");
const navBack           = document.querySelector("#navBack");
const writeNoteBtn      = document.querySelector("#writeNoteBtn");
const skipNoteBtn       = document.querySelector("#skipNoteBtn");
const shareLink         = document.querySelector("#shareLink");
const copyLinkBtn       = document.querySelector("#copyLinkBtn");
const copyStatus        = document.querySelector("#copyStatus");
const finalBouquetImage = document.querySelector("#finalBouquetImage");
const bouquetDownload   = document.querySelector("#bouquetDownload");
const startOverBtn      = document.querySelector("#startOverBtn");

let selectedItem = null;
let draggedItem  = null;
let offsetX = 0, offsetY = 0;
let topLayer = 1;

// track which step we're on so nav buttons know what to do
// step1 = flowers, step2 = bows
let currentStep = "step1";

// ── Sound ──
const buttonSound = new Audio('mixkit-pen-click-and-release-1115.wav');
function playSound() {
    buttonSound.currentTime = 0;
    buttonSound.play().catch(() => {});
}

// ════════════════════════════════
//  SCREEN SWITCHING
// ════════════════════════════════
function showScreen(id) {
    document.querySelectorAll(".screen").forEach(s => s.classList.remove("active"));
    document.getElementById(id).classList.add("active");
}

// ════════════════════════════════
//  STEP SWITCHING
// ════════════════════════════════
function showStep(stepId) {
    document.querySelectorAll(".step-panel").forEach(p => p.classList.remove("active"));
    document.getElementById(stepId).classList.add("active");
    currentStep = stepId;
    updateNavButtons();
}

// Update nav button labels and visibility based on current step
function updateNavButtons() {
    if (currentStep === "step1") {
        // on flowers step — no back, next goes to bows
        navBack.style.visibility = "hidden";
        navNext.textContent = "Next →";
        navNext.style.display = "inline-block";
    } else if (currentStep === "step2") {
        // on bows step — back goes to flowers, next creates bouquet
        navBack.style.visibility = "visible";
        navNext.textContent = "Create Bouquet";
        navNext.style.display = "inline-block";
    }
}

// Nav NEXT button
navNext.addEventListener("click", () => {
    playSound();
    if (currentStep === "step1") {
        showStep("step2");
    } else if (currentStep === "step2") {
        createFinalBouquet();
    }
});

// Nav BACK button
navBack.addEventListener("click", () => {
    if (currentStep === "step2") {
        showStep("step1");
    }
});

// ── initialise nav on load ──
updateNavButtons();

// ════════════════════════════════
//  FLOWER / BOW OPTIONS
// ════════════════════════════════
document.querySelectorAll("[data-flower], [data-bow]").forEach(btn => {
    btn.addEventListener("click", () => {
        const src  = btn.dataset.flower || btn.dataset.bow;
        const type = btn.dataset.flower ? "flower" : "bow";
        addItemToWorkspace(src, type);
        playSound();
    });
});

// ════════════════════════════════
//  WORKSPACE TOOLS
// ════════════════════════════════
if (mirrorBtn) mirrorBtn.addEventListener("click", () => {
    if (!selectedItem) return;
    selectedItem.dataset.mirrored = String(selectedItem.dataset.mirrored !== "true");
    updateTransform(selectedItem);
});

if (rotateBtn) rotateBtn.addEventListener("click", () => {
    if (!selectedItem) return;
    selectedItem.dataset.rotation = String((Number(selectedItem.dataset.rotation || 0) + 15) % 360);
    updateTransform(selectedItem);
});

if (deleteBtn) deleteBtn.addEventListener("click", () => {
    if (!selectedItem) return;
    selectedItem.remove();
    selectedItem = null;
});

// Deselect on empty click
document.addEventListener("click", e => {
    if (!e.target.closest(".placed-item")) {
        document.querySelectorAll(".placed-item").forEach(i => i.classList.remove("selected"));
        selectedItem = null;
    }
});

// ════════════════════════════════
//  NOTE PROMPT BUTTONS
// ════════════════════════════════

// "Write a note" — placeholder for now, you'll wire up the API here later
writeNoteBtn.addEventListener("click", () => {
    playSound();
    // TODO: call your API and show note writing UI here
    alert("Note writing coming soon! ");
});

// "Skip" — go straight to final screen
skipNoteBtn.addEventListener("click", () => {
    playSound();
    showScreen("screen-final");
});

// ════════════════════════════════
//  COPY LINK
// ════════════════════════════════
if (copyLinkBtn) copyLinkBtn.addEventListener("click", () => {
    if (!shareLink) return;
    shareLink.select();
    navigator.clipboard.writeText(shareLink.value)
        .then(() => { if (copyStatus) copyStatus.textContent = "Link copied! 🎉"; })
        .catch(() => {
            document.execCommand("copy");
            if (copyStatus) copyStatus.textContent = "Link copied!";
        });
});

// ════════════════════════════════
//  START OVER
// ════════════════════════════════
if (startOverBtn) startOverBtn.addEventListener("click", () => {
    // clear workspace
    workspace.querySelectorAll(".placed-item").forEach(i => i.remove());
    // restore tools
    document.querySelector(".workspace-tools").style.display = "flex";
    selectedItem = null;
    // go back to step 1
    showStep("step1");
    showScreen("screen-builder");
});

// ════════════════════════════════
//  DRAG & DROP
// ════════════════════════════════
function addItemToWorkspace(src, type) {
    if (!src || !workspace) return;
    const item  = document.createElement("img");
    const count = workspace.querySelectorAll(".placed-item").length;

    item.src = src;
    item.className = "placed-item";
    item.draggable = false;
    item.dataset.mirrored = "false";
    item.dataset.rotation = "0";
    item.dataset.type = type;
    item.style.left   = `${80 + count * 18}px`;
    item.style.top    = `${80 + count * 14}px`;
    item.style.zIndex = String(topLayer++);
    if (type === "bow") item.style.width = "130px";

    item.addEventListener("pointerdown", startDrag);
    item.addEventListener("click", selectItem);
    workspace.appendChild(item);
    selectItem({ currentTarget: item });
}

function selectItem(e) {
    document.querySelectorAll(".placed-item").forEach(i => i.classList.remove("selected"));
    selectedItem = e.currentTarget;
    selectedItem.classList.add("selected");
    selectedItem.style.zIndex = String(topLayer++);
}

function updateTransform(item) {
    const m = item.dataset.mirrored === "true" ? -1 : 1;
    const r = Number(item.dataset.rotation || 0);
    item.style.transform = `scaleX(${m}) rotate(${r}deg)`;
}

function startDrag(e) {
    draggedItem = e.currentTarget;
    selectItem(e);
    const rect = draggedItem.getBoundingClientRect();
    offsetX = e.clientX - rect.left;
    offsetY = e.clientY - rect.top;
    draggedItem.classList.add("dragging");
    draggedItem.setPointerCapture(e.pointerId);
    draggedItem.addEventListener("pointermove", onDrag);
    draggedItem.addEventListener("pointerup",   stopDrag);
    draggedItem.addEventListener("pointercancel", stopDrag);
}

function onDrag(e) {
    if (!draggedItem || !workspace) return;
    const wr = workspace.getBoundingClientRect();
    let x = e.clientX - wr.left - offsetX;
    let y = e.clientY - wr.top  - offsetY;
    x = Math.max(0, Math.min(x, workspace.clientWidth  - draggedItem.offsetWidth));
    y = Math.max(0, Math.min(y, workspace.clientHeight - draggedItem.offsetHeight));
    draggedItem.style.left = `${x}px`;
    draggedItem.style.top  = `${y}px`;
}

function stopDrag(e) {
    if (!draggedItem) return;
    draggedItem.releasePointerCapture(e.pointerId);
    draggedItem.removeEventListener("pointermove", onDrag);
    draggedItem.removeEventListener("pointerup",   stopDrag);
    draggedItem.removeEventListener("pointercancel", stopDrag);
    draggedItem.classList.remove("dragging");
    draggedItem = null;
}

// ════════════════════════════════
//  CREATE FINAL BOUQUET
// ════════════════════════════════
async function createFinalBouquet() {
    // render canvas
    const bouquetDataUrl = await renderBouquetCanvas();

    // build share link data
    const items = Array.from(workspace.querySelectorAll(".placed-item")).map(item => ({
        type:     item.dataset.type,
        src:      item.getAttribute("src"),
        mirrored: item.dataset.mirrored,
        rotation: item.dataset.rotation,
        left:     item.style.left,
        top:      item.style.top,
    }));
    const pageUrl = window.location.href.split("?")[0];
    if (shareLink) shareLink.value = `${pageUrl}?bouquet=${encodeURIComponent(JSON.stringify(items))}`;

    // set bouquet image and download link
    if (finalBouquetImage) {
        finalBouquetImage.src = bouquetDataUrl;
        bouquetDownload.href  = bouquetDataUrl;
    }

    // lock workspace so nothing can be moved after creating
    workspace.querySelectorAll(".placed-item").forEach(item => {
        item.style.pointerEvents = "none";
        item.classList.remove("selected");
    });
    document.querySelector(".workspace-tools").style.display = "none";
    selectedItem = null;

    // show note prompt instead of going straight to final
    showScreen("screen-note-prompt");
}

async function renderBouquetCanvas() {
    const canvas = document.createElement("canvas");
    const ctx    = canvas.getContext("2d");
    canvas.width  = workspace.clientWidth;
    canvas.height = workspace.clientHeight;

    ctx.fillStyle = "rgba(255,255,255,0.85)";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    const items = Array.from(workspace.querySelectorAll(".placed-item"))
        .sort((a, b) => Number(a.style.zIndex) - Number(b.style.zIndex));

    for (const item of items) await drawItem(ctx, item);
    return canvas.toDataURL("image/png");
}

function drawItem(ctx, item) {
    return new Promise(resolve => {
        const img = new Image();
        img.onload = () => {
            const x   = parseFloat(item.style.left) || 0;
            const y   = parseFloat(item.style.top)  || 0;
            const w   = item.offsetWidth;
            const h   = item.offsetHeight;
            const rot = Number(item.dataset.rotation || 0) * Math.PI / 180;
            const mir = item.dataset.mirrored === "true" ? -1 : 1;
            ctx.save();
            ctx.translate(x + w / 2, y + h / 2);
            ctx.scale(mir, 1);
            ctx.rotate(rot);
            ctx.drawImage(img, -w / 2, -h / 2, w, h);
            ctx.restore();
            resolve();
        };
        img.onerror = () => resolve();
        img.src = item.src;
    });
}