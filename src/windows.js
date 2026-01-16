"use strict";
// open window code
let highestZ = 10;
function openWindow(id, contentPath) {
    let win = document.getElementById(id);
    if (!win && contentPath) {
        fetch(contentPath)
            .then(function (res) {
            return res.text();
        })
            .then(function (html) {
            document
                .getElementById("windows-container")
                .insertAdjacentHTML("beforeend", html);
            win = document.getElementById(id);
            if (win) {
                win.dataset.loaded = "true";
                showWindow(win);
            }
        });
    }
    else if (win) {
        showWindow(win);
    }
}


// show window code
function showWindow(win) {
    win.style.display = "block";
    centerWindow(win);
    bringToFront(win);
    makeDraggable(win);
}
// to center the window
function centerWindow(win) {
    const rect = win.getBoundingClientRect();
    const centerX = window.innerWidth / 2 - rect.width / 2;
    const centerY = window.innerHeight / 2 - rect.height / 2;
    win.style.left = `${Math.max(centerX, 0)}px`;
    win.style.top = `${Math.max(centerY, 0)}px`;
}
// close the window
function closeWindow(id) {
    const win = document.getElementById(id);
    if (win)
        win.style.display = "none";
}
function bringToFront(win) {
    highestZ++;
    win.style.zIndex = highestZ.toString();
}
function makeDraggable(win) {
    const titleBar = win.querySelector(".title-bar");
    if (!titleBar)
        return;
    let offsetX = 0;
    let offsetY = 0;
    let dragging = false;
    titleBar.onmousedown = (e) => {
        dragging = true;
        bringToFront(win);
        offsetX = e.clientX - win.offsetLeft;
        offsetY = e.clientY - win.offsetTop;
        document.onmousemove = (e) => {
            if (!dragging)
                return;
            win.style.left = e.clientX - offsetX + "px";
            win.style.top = e.clientY - offsetY + "px";
        };
        document.onmouseup = () => {
            dragging = false;
            document.onmousemove = null;
            document.onmouseup = null;
        };
    };
}


// windows.js

async function openMeowlitaire() {
    const id = "meowlitaireWin";
    const contentPath = "apps/meowlitaire/meowlitaire.html";
    let win = document.getElementById(id);

    // If window doesn't exist, fetch and inject it
    if (!win) {
        try {
            const res = await fetch(contentPath);
            const html = await res.text();
            
            // Inject into your container
            const container = document.getElementById("windows-container");
            container.insertAdjacentHTML("beforeend", html);
            
            win = document.getElementById(id);
            win.dataset.loaded = "true";
            
            showWindow(win);

            // --- THE FIX: Force Center after a tiny delay ---
            // This waits 10ms for the CSS to apply so we know the REAL height
            setTimeout(() => {
                centerWindow(win);
            }, 10);
            // ------------------------------------------------
            

            // Wake up the kittens
            // If the script isn't in the DOM yet, add it
            if (typeof initGame !== "function") {
                const script = document.createElement("script");
                script.src = "apps/meowlitaire/meowlitaire.js";
                script.onload = () => {
                    console.log("Meowlitaire script loaded via openMeowlitaire 🐈");
                    initGame();
                };
                document.body.appendChild(script);
            } else {
                initGame();
            }
        } catch (err) {
            console.error("Meowlitaire failed to boot:", err);
        }
    } else {
        // If it already exists, just show it and reset the game
        showWindow(win);
        if (typeof initGame === "function") {
            initGame();
        }
    }
}
