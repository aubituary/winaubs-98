// apps/meowlitaire/meowlitaire.js
const RANKS = ["A", "2", "3", "4", "5", "6", "7", "8", "9", "10", "J", "Q", "K"];
let state = {
    tableau: [], 
    deck: [],
    completed: 0
};

function initGame() {
    console.log("Meowlitaire Spider Mode: 2-DECK INIT 🐾");
    state.tableau = [[], [], [], [], [], [], [], [], [], []];
    state.deck = [];
    state.completed = 0;

    // RESET UI FIELDS FOR NEW GAME
    const scoreEl = document.getElementById('score-text');
    const completedContainer = document.getElementById('completed-container');
    
    if (scoreEl) scoreEl.innerText = "0";          
    if (completedContainer) completedContainer.innerHTML = ''; 

    // FORCE the stock pile to show up for the new game
    const stockEl = document.getElementById('stock-container');
    if (stockEl) stockEl.style.visibility = "visible";

    // CREATE 104 CARDS (8 full suits of 13)
    for (let i = 0; i < 8; i++) {
        RANKS.forEach((rank, index) => {
            state.deck.push({ 
                rank, 
                value: index + 1, 
                faceUp: false,
                id: `c-${i}-${rank}-${Math.random()}`.replace('.','')
            });
        });
    }

    // Shuffle
    for (let i = state.deck.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [state.deck[i], state.deck[j]] = [state.deck[j], state.deck[i]];
    }

    dealInitial();
}

function dealInitial() {
    // Spider Logic: 54 cards dealt initially
    const dealCounts = [6, 6, 6, 6, 5, 5, 5, 5, 5, 5];
    
    dealCounts.forEach((count, colIdx) => {
        for(let i=0; i<count; i++) {
            state.tableau[colIdx].push(state.deck.pop());
        }
    });

    // Flip top cards
    state.tableau.forEach(col => {
        if (col.length > 0) col[col.length - 1].faceUp = true;
    });

    updateUI();
}

// DEAL EXTRA CARDS (The Click Function)
function dealNewRow() {
    if (state.deck.length === 0) return;
    
    // Deal 1 card to each of the 10 columns
    state.tableau.forEach(col => {
        if (state.deck.length > 0) {
            const c = state.deck.pop();
            c.faceUp = true; // Dealt cards are always face up
            col.push(c);
        }
    });

    updateUI();
}

function updateUI() {
    renderTableau();
    updateStockDisplay();
}

function updateStockDisplay() {
    const stockEl = document.getElementById('stock-container');
    
    // Simple Visibility Toggle (No numbers)
    if (state.deck.length > 0) {
        if (stockEl) stockEl.style.visibility = "visible";
    } else {
        if (stockEl) stockEl.style.visibility = "hidden"; 
    }
}

function renderTableau() {
    const board = document.getElementById('meow-tableau');
    if (!board) return;
    board.innerHTML = '';

    state.tableau.forEach((colData, colIdx) => {
        const colEl = document.createElement('div');
        colEl.className = 'tableau-col';
        colEl.ondragover = (e) => e.preventDefault();
        colEl.ondrop = (e) => handleDrop(e, colIdx);

        colData.forEach((card, cardIdx) => {
            const cardEl = document.createElement('div');
            cardEl.className = `cat-card ${card.faceUp ? 'up' : 'down'}`;
            cardEl.style.top = `${cardIdx * 25}px`; 
            cardEl.style.zIndex = cardIdx;

            if (card.faceUp) {
                cardEl.innerHTML = `<div class="card-rank">${card.rank}</div><div class="card-suit">🐈</div>`;
                cardEl.draggable = isStackMovable(colData, cardIdx);
                cardEl.ondragstart = (e) => handleDragStart(e, colIdx, cardIdx);
            } else {
                cardEl.innerHTML = `<div class="card-back"></div>`;
            }
            colEl.appendChild(cardEl);
        });
        board.appendChild(colEl);
    });
}

function isStackMovable(col, idx) {
    for (let i = idx; i < col.length - 1; i++) {
        if (col[i].value !== col[i+1].value + 1) return false;
    }
    return true;
}

function handleDragStart(e, colIdx, cardIdx) {
    const data = { colIdx, cardIdx };
    e.dataTransfer.setData("text/plain", JSON.stringify(data));
    
    // Ghost Drag
    const ghost = document.createElement("div");
    ghost.className = "drag-ghost";
    const colElement = document.querySelectorAll(".tableau-col")[colIdx];
    const allCards = Array.from(colElement.children);
    const stackToDrag = allCards.slice(cardIdx);

    stackToDrag.forEach((cardEl, i) => {
        const clone = cardEl.cloneNode(true);
        clone.style.top = `${i * 25}px`; 
        clone.style.left = "0px";
        ghost.appendChild(clone);
    });
    document.body.appendChild(ghost);
    e.dataTransfer.setDragImage(ghost, 25, 25);
    setTimeout(() => document.body.removeChild(ghost), 0);
}

function handleDrop(e, targetColIdx) {
    e.preventDefault();
    try {
        const rawData = e.dataTransfer.getData("text/plain");
        if (!rawData) return;
        const data = JSON.parse(rawData);
        
        const sourceCol = state.tableau[data.colIdx];
        const targetCol = state.tableau[targetColIdx];
        const movingStack = sourceCol.slice(data.cardIdx);
        const topMover = movingStack[0];
        const targetCard = targetCol[targetCol.length - 1];

        if (!targetCard || targetCard.value === topMover.value + 1) {
            sourceCol.splice(data.cardIdx);
            targetCol.push(...movingStack);
            
            if (sourceCol.length > 0) sourceCol[sourceCol.length - 1].faceUp = true;
            
            checkWinSequence(targetColIdx);
            updateUI();
        }
    } catch (err) { console.error(err); }
}

function checkWinSequence(colIdx) {
    const col = state.tableau[colIdx];
    if (col.length < 13) return;

    const potentialStack = col.slice(-13);
    if (potentialStack[0].value !== 13) return; // Must start with King

    for (let i = 0; i < 12; i++) {
        if (potentialStack[i].value !== potentialStack[i+1].value + 1) return;
    }

    // POOF!
    col.splice(col.length - 13, 13);
    if (col.length > 0) col[col.length - 1].faceUp = true;

    // Add Trophy
    state.completed++;
    const trophy = document.createElement('div');
    trophy.className = 'cat-card up';
    trophy.innerHTML = `<div class="card-rank">K</div><div class="card-suit">👑</div>`;
    trophy.style.position = "relative"; 
    trophy.style.marginRight = "-30px"; // Stack effect
    
    const container = document.getElementById('completed-container');
    if (container) container.appendChild(trophy);
    
    const scoreText = document.getElementById('score-text');
    if (scoreText) scoreText.innerText = state.completed * 100;

    if (state.completed === 8) setTimeout(() => alert("YOU WON! 🐈🏆"), 100);
}

// --- MODAL LOGIC ---

async function resetGame() {
    let modalContainer = document.getElementById('reset-modal-container');
    
    // If the modal isn't loaded yet, fetch it once
    if (modalContainer && modalContainer.innerHTML === "") {
        try {
            const res = await fetch('apps/meowlitaire/reset_modal.html');
            const html = await res.text();
            modalContainer.innerHTML = html;
        } catch (e) { console.error("Could not load reset modal", e); }
    }
    
    // Show it
    if (modalContainer) modalContainer.style.display = 'block';
}

function closeResetModal() {
    const el = document.getElementById('reset-modal-container');
    if (el) el.style.display = 'none';
}

function confirmReset() {
    closeResetModal();
    initGame(); // Re-shuffles and deals
}

async function showAboutMeow() {
    let container = document.getElementById('about-meow-include');
    if (!container) {
        // Create container if it doesn't exist in meowlitaire.html
        container = document.createElement('div');
        container.id = 'about-meow-include';
        document.body.appendChild(container);
    }

    if (container.innerHTML === "") {
        try {
            const res = await fetch('apps/meowlitaire/about_modal.html');
            const html = await res.text();
            container.innerHTML = html;
        } catch (e) { console.error("Could not load about modal", e); }
    } else {
        // If already loaded, just make sure it's visible (logic handled inside the HTML mostly)
        // But re-injecting ensures it pops up on top
        const res = await fetch('apps/meowlitaire/about_modal.html');
        const html = await res.text();
        container.innerHTML = html;
    }
}

function closeAboutMeow() {
    const el = document.getElementById('about-meow-include');
    if (el) el.innerHTML = '';
}

// Start Game
initGame();