let users = [];
let bubbles = [];
let spawnInterval = null;

let gameStartTime = 0;
let timerInterval = null;

let playerFish = {
    x: 100,
    y: 200,
    size: 20,
    score: 0
};

let game = {
    level: 1,
    active: false,
    enemies: []
};

let keys = {
    ArrowUp: false,
    ArrowDown: false,
    ArrowLeft: false,
    ArrowRight: false
};

// איפוס סשן בכניסה לדף
window.addEventListener('DOMContentLoaded', function() {
    sessionStorage.removeItem('currentUser'); 
    showPage('home-page'); 
});

// ניווט בין עמודים
function showPage(pageId) {
    let allPages = document.querySelectorAll('.page');
    allPages.forEach(function(page) {
        page.classList.remove('active');
    });
    document.getElementById(pageId).classList.add('active');

    if (pageId === 'scoreboard-page') {
        renderScoreboard();
    }
}

// בדיקת התחברות לפני תחילת משחק
function startGameFromNav() {
    let currentUserData = sessionStorage.getItem('currentUser');
    
    if (!currentUserData) {
        alert("עלייך להתחבר קודם כדי להתחיל לשחק!");
        showPage('login-page');
        return;
    }
    
    showPage('game-page');
    startGame();
}

// מעבר לפרופיל עם הגנה
function goToProfilePage() {
    let currentUserData = sessionStorage.getItem('currentUser');
    if (!currentUserData) {
        alert("עלייך להתחבר קודם כדי לצפות בפרופיל האישי!");
        showPage('login-page');
        return;
    }
    renderProfile();
    showPage('profile-page');
}

// פונקציית הרשמה
function handleRegister() {
    let userIn = document.getElementById('reg-username').value;
    let passIn = document.getElementById('reg-password').value;

    if (userIn === "" || passIn === "") {
        alert("נא למלא את כל השדות!");
        return;
    }

    let savedUsers = localStorage.getItem('users');
    users = savedUsers ? JSON.parse(savedUsers) : [];

    let isExist = users.find(function(u) {
        return u.username === userIn;
    });

    if (isExist) {
        alert("שם משתמש זה כבר קיים, נא לבחור שם אחר.");
        return;
    }

    let newPlayer = {
        username: userIn,
        password: passIn,
        highScore: 0,
        maxSize: 20,
        gamesPlayed: 0,
        wins: 0,
        losses: 0,
        totalPlayTime: 0
    };

    users.push(newPlayer);
    localStorage.setItem('users', JSON.stringify(users));

    alert("נרשמת בהצלחה! כעת את יכולה להתחבר.");
    showPage('login-page');
}

// פונקציית התחברות
function handleLogin() {
    let userIn = document.getElementById('login-username').value;
    let passIn = document.getElementById('login-password').value;

    let savedUsers = localStorage.getItem('users');
    users = savedUsers ? JSON.parse(savedUsers) : [];

    let foundUser = users.find(function(u) {
        return u.username === userIn && u.password === passIn;
    });

    if (foundUser) {
        sessionStorage.setItem('currentUser', JSON.stringify(foundUser));
        showPage('game-page');
        startGame(); 
    } else {
        alert("שם משתמש או סיסמה שגויים, נא לנסות שוב.");
    }
}

// האזנה למקשי המקלדת
window.addEventListener("keydown", function(event) {
    if (event.key in keys) {
        event.preventDefault(); 
        keys[event.key] = true;
    }
});

window.addEventListener("keyup", function(event) {
    if (event.key in keys) {
        keys[event.key] = false;
    }
});

// הזזת השחקן בתוך הגבולות
function movePlayer() {
    let gamePage = document.getElementById("game-page");
    if (!gamePage || !gamePage.classList.contains("active")) return;

    let speed = 5;
    if (keys.ArrowUp) playerFish.y -= speed;
    if (keys.ArrowDown) playerFish.y += speed;
    if (keys.ArrowLeft) playerFish.x -= speed;
    if (keys.ArrowRight) playerFish.x += speed;

    if (playerFish.x < playerFish.size) playerFish.x = playerFish.size;
    if (playerFish.x > 1300 - playerFish.size) playerFish.x = 1300 - playerFish.size;
    if (playerFish.y < playerFish.size) playerFish.y = playerFish.size;
    if (playerFish.y > 600 - playerFish.size) playerFish.y = 600 - playerFish.size;
}

// יצירת דג אויב רנדומלי
function createEnemyFish() {
    let canvas = document.getElementById("gameCanvas");
    if (!canvas || !game.active) return;

    let baseSize = playerFish.size; 
    let minSize = Math.max(10, baseSize - 12); 
    let maxSize = baseSize + 15;              
    let randomSize = Math.floor(Math.random() * (maxSize - minSize + 1)) + minSize;
    let randomY = Math.floor(Math.random() * (canvas.height - 40)) + 20;

    let fishEmojis = ["🐟", "🐠", "🐡", "🐙", "🦑", "🪼", "🦈", "🐬", "🐳", "🐋"];
    let randomEmoji = fishEmojis[Math.floor(Math.random() * fishEmojis.length)];
    let randomSpeed = (Math.random() * 2) + 1.5; 

    let newEnemy = {
        x: canvas.width + 30,
        y: randomY,
        size: randomSize,
        emoji: randomEmoji, 
        speed: randomSpeed
    };

    game.enemies.push(newEnemy);
    adjustSpawnRate();
}

// ציור המשחק על הקנבס
function drawGame() {
    let canvas = document.getElementById("gameCanvas");
    if (!canvas) return;
    let ctx = canvas.getContext("2d");

    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    if (typeof updateAndDrawBubbles === "function") {
        updateAndDrawBubbles(ctx);
    }

    drawPlayerFishInside(ctx); 

    game.enemies.forEach(function(enemy) {
        ctx.save();
        ctx.font = `${enemy.size * 2}px Arial`;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(enemy.emoji, enemy.x, enemy.y);
        ctx.restore();
    });

    ctx.font = "bold 20px Arial";
    ctx.fillStyle = "#004d40"; 
    ctx.textAlign = "left";
    ctx.fillText("ניקוד: " + playerFish.score, 20, 35);
    ctx.fillText("גודל: " + Math.floor(playerFish.size), 20, 65);
}

// ציור שחקן וכיוון תנועה
function drawPlayerFishInside(ctx) {
    ctx.save();
    ctx.font = `${playerFish.size * 2}px Arial`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";

    if (keys.ArrowRight) {
        ctx.translate(playerFish.x, playerFish.y);
        ctx.scale(-1, 1); 
        ctx.fillText("🐠", 0, 0);
    } else {
        ctx.fillText("🐠", playerFish.x, playerFish.y);
    }
    ctx.restore();
}




// לולאת המשחק המרכזית
function updateGame() {
    if (!game.active) return;

    movePlayer();
    game.enemies.forEach(function(enemy) {
        enemy.x -= enemy.speed;
    });

    checkCollisions();

    game.enemies = game.enemies.filter(function(enemy) {
        return enemy.x > -50;
    });

    drawGame();
    requestAnimationFrame(updateGame);
}

// עדכון זמן על המסך
function updateTimerDisplay() {
    let elapsedSeconds = Math.floor((Date.now() - gameStartTime) / 1000);
    let minutes = Math.floor(elapsedSeconds / 60).toString().padStart(2, '0');
    let seconds = (elapsedSeconds % 60).toString().padStart(2, '0');
    let timerDiv = document.getElementById('game-timer');
    if (timerDiv) {
        timerDiv.innerText =`שעון: ${minutes}:${seconds}`;
    }
}

// אתחול והתחלת משחק
function startGame() {
    game.active = true;
    game.enemies = []; 
    bubbles = []; 
    
    if (spawnInterval) clearInterval(spawnInterval);
    if (timerInterval) clearInterval(timerInterval);

    gameStartTime = Date.now();
    timerInterval = setInterval(updateTimerDisplay, 1000);

    let instructions = document.getElementById('game-instructions');
    if (instructions) {
        instructions.classList.remove('fade-out'); 
        setTimeout(function() {
            instructions.classList.add('fade-out');
        }, 300); 
    }

    // התיקון לבאג: ניקוי הסטטוס של סיום המשחק מהכפתורים בכל תחילת משחק מחדש
    let restartBtn = document.getElementById('restart-btn');
    if (restartBtn) {
        restartBtn.style.display = 'none';
        restartBtn.classList.remove('game-over-layout'); // מסיר את עיצוב סוף המשחק
    }

    let homeBtn = document.getElementById('home-btn');
    if (homeBtn) {
        homeBtn.classList.remove('game-over-layout'); // מחזיר את הכפתור למיקום המקורי שלו למעלה
    }

    playerFish.x = 100; 
    playerFish.y = 200;
    playerFish.size = 20;
    playerFish.score = 0; 

    keys.ArrowUp = false;
    keys.ArrowDown = false;
    keys.ArrowLeft = false;
    keys.ArrowRight = false;
    
    spawnInterval = setInterval(createEnemyFish, 1950);
    updateGame();
}

// בדיקת פגיעות בין דגים
function checkCollisions() {
    for (let i = game.enemies.length - 1; i >= 0; i--) {
        let enemy = game.enemies[i];
        let dx = playerFish.x - enemy.x;
        let dy = playerFish.y - enemy.y;
        let distance = Math.sqrt(dx * dx + dy * dy);

        if (distance < playerFish.size + enemy.size) {
            if (playerFish.size >= enemy.size) {
                playEatSound();
                game.enemies.splice(i, 1);
                playerFish.score += Math.floor(enemy.size);
                playerFish.size += 0.8; 

                if (playerFish.size >= 60) {
                    endGameSession(true);
                    return;
                }
            } else {
                endGameSession(false);
                return; 
            }
        }
    }
}

// סיום משחק וסיכום נתונים
function endGameSession(isWin) {
    game.active = false; 
    clearInterval(spawnInterval);
    clearInterval(timerInterval);

    let sessionDuration = Math.floor((Date.now() - gameStartTime) / 1000);

    if (isWin) {
        alert("🎉 כל הכבוד! הגעת לגודל מקסימלי וניצחת במשחק! 🎉\nהניקוד שלך: " + playerFish.score);
    } else {
        playGameOverSound();
        alert("אוי לא! דג גדול ממך אכל אותך. המשחק נגמר!\nהניקוד שלך: " + playerFish.score);
    }

    saveStatsToStorage(isWin, sessionDuration);

    let restartBtn = document.getElementById('restart-btn');
    let homeBtn = document.getElementById('home-btn');

    if (restartBtn) restartBtn.classList.add('game-over-layout');
    if (homeBtn) homeBtn.classList.add('game-over-layout');
}

function restartGame() {
    game.enemies = []; 
    let restartBtn = document.getElementById('restart-btn');
    let homeBtn = document.getElementById('home-btn');
    if (restartBtn) restartBtn.classList.remove('game-over-layout');
    if (homeBtn) homeBtn.classList.remove('game-over-layout');
    startGame();       
}

function goToHomeFromGame() {
    game.active = false;
    clearInterval(spawnInterval);
    clearInterval(timerInterval);
    
    let restartBtn = document.getElementById('restart-btn');
    if (restartBtn) restartBtn.style.display = 'none';
    
    showPage('home-page');
}

// שמירת הסטטיסטיקות בזיכרון המקומי
function saveStatsToStorage(isWin, duration) {
    let currentUserData = sessionStorage.getItem('currentUser');
    if (!currentUserData) return;
    
    let currentUser = JSON.parse(currentUserData);
    let savedUsers = localStorage.getItem('users');
    if (savedUsers) {
        users = JSON.parse(savedUsers);
    }

    let userInList = users.find(function(u) {
        return u.username === currentUser.username;
    });

    if (userInList) {
        userInList.gamesPlayed += 1;
        if (isWin) {
            userInList.wins += 1;
        } else {
            userInList.losses += 1;
        }
        userInList.totalPlayTime += duration;

        // בדיקה ועדכון של שיא הניקוד + שמירת תאריך
        if (playerFish.score > userInList.highScore) {
            userInList.highScore = playerFish.score;
            
            // יצירת פורמט תאריך פשוט: יום/חודש/שנה
            let now = new Date();
            userInList.highScoreDate = now.getDate() + '/' + (now.getMonth() + 1) + '/' + now.getFullYear();
            
            alert("כל הכבוד! שברת את השיא האישי שלך! השיא החדש: " + playerFish.score);
        }
        if (playerFish.size > userInList.maxSize) {
            userInList.maxSize = playerFish.size;
        }

        localStorage.setItem('users', JSON.stringify(users));
        sessionStorage.setItem('currentUser', JSON.stringify(userInList));
    }
}

// הצגת טבלת שיאים (5 מובילים)
function renderScoreboard() {
    let savedUsers = localStorage.getItem('users');
    users = savedUsers ? JSON.parse(savedUsers) : [];

    users.sort(function(a, b) {
        return b.highScore - a.highScore;
    });

    let listElement = document.getElementById("score-list");
    if (!listElement) return;
    listElement.innerHTML = ""; 

    users.slice(0, 5).forEach(function(user) {
        let li = document.createElement("li");
        let dateStr = user.highScoreDate ? user.highScoreDate : "טרם נקבע";
    
        li.innerHTML = `<strong>${user.username}</strong> — שיא ניקוד: ${user.highScore} <span style="font-size: 0.9rem; color: #b0bec5;">(${dateStr})</span>`;
        listElement.appendChild(li);
    });
}

// עדכון נתוני פרופיל אישי
function renderProfile() {
    let currentUserData = sessionStorage.getItem('currentUser');
    if (!currentUserData) return;
    
    let currentUser = JSON.parse(currentUserData);

    let accuracy = 0;
    if (currentUser.gamesPlayed > 0) {
        accuracy = Math.round((currentUser.wins / currentUser.gamesPlayed) * 100);
    }

    let avgTime = 0;
    if (currentUser.gamesPlayed > 0) {
        avgTime = Math.round(currentUser.totalPlayTime / currentUser.gamesPlayed);
    }

    document.getElementById('prof-title').innerText = `שלום, ${currentUser.username} 🦈`;
    document.getElementById('prof-games').innerText = currentUser.gamesPlayed;
    document.getElementById('prof-wins').innerText = currentUser.wins;
    document.getElementById('prof-losses').innerText = currentUser.losses;
    document.getElementById('prof-accuracy').innerText = accuracy + "%";
    document.getElementById('prof-highscore').innerText = currentUser.highScore;
    document.getElementById('prof-avgtime').innerText = avgTime + " שניות";
}

// יצירת אפקטים קוליים בעזרת קוד
function playEatSound() {
    let audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    let oscillator = audioCtx.createOscillator();
    let gainNode = audioCtx.createGain();
    oscillator.connect(gainNode);
    gainNode.connect(audioCtx.destination);
    oscillator.type = 'sine';
    oscillator.frequency.setValueAtTime(150, audioCtx.currentTime); 
    oscillator.frequency.exponentialRampToValueAtTime(400, audioCtx.currentTime + 0.15); 
    gainNode.gain.setValueAtTime(0.3, audioCtx.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.15); 
    oscillator.start();
    oscillator.stop(audioCtx.currentTime + 0.15);
}

function playGameOverSound() {
    let audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    let oscillator = audioCtx.createOscillator();
    let gainNode = audioCtx.createGain();
    oscillator.connect(gainNode);
    gainNode.connect(audioCtx.destination);
    oscillator.type = 'sawtooth'; 
    oscillator.frequency.setValueAtTime(300, audioCtx.currentTime);
    oscillator.frequency.linearRampToValueAtTime(80, audioCtx.currentTime + 0.6); 
    gainNode.gain.setValueAtTime(0.4, audioCtx.currentTime);
    gainNode.gain.linearRampToValueAtTime(0.01, audioCtx.currentTime + 0.6);
    oscillator.start();
    oscillator.stop(audioCtx.currentTime + 0.6);
}

// אפקט בועות רקע בקנבס
function createBubble() {
    if (Math.random() < 0.06) { 
        bubbles.push({
            x: Math.random() * 1300, 
            y: 620,                                  
            size: Math.random() * 12 + 2, 
            speed: Math.random() * 1.5 + 0.5 
        });
    }
}

function updateAndDrawBubbles(ctx) {
    createBubble();
    
    ctx.save();
    ctx.fillStyle = "rgba(255, 255, 255, 0.15)"; 
    ctx.strokeStyle = "rgba(255, 255, 255, 0.8)"; 
    ctx.lineWidth = 1; 

    for (let i = bubbles.length - 1; i >= 0; i--) {
        let bubble = bubbles[i];
        bubble.y -= bubble.speed; 
        
        ctx.beginPath();
        ctx.arc(bubble.x, bubble.y, bubble.size, 0, Math.PI * 2);
        ctx.fill();   
        ctx.stroke(); 
        
        if (bubble.y < -bubble.size) {
            bubbles.splice(i, 1);
        }
    }
    ctx.restore();
}

// ניקוי כל המידע מהדפדפן
function clearAllData() {
    if (confirm("האם את בטוחה שברצונך למחוק את כל המשתמשים והסטטיסטיקות? פעולה זו תנקה את כל הזיכרון.")) {
        localStorage.clear();    
        sessionStorage.clear();   
        alert("הכל נמחק בהצלחה! העמוד יתרענן כעת.");
        location.reload();        
    }
}