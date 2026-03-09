// Elements
const initialScreen = document.getElementById('initial-screen');
const measurementScreen = document.getElementById('measurement-screen');
const selectionModal = document.getElementById('selection-modal');
const switchModal = document.getElementById('switch-modal');

const totalFrontTimeDisplay = document.getElementById('total-front-time-display');
const totalBackTimeDisplay = document.getElementById('total-back-time-display');

const measuringFrontTime = document.getElementById('measuring-front-time');
const measuringBackTime = document.getElementById('measuring-back-time');
const measuringTotalTime = document.getElementById('measuring-total-time');

const currentModeLabel = document.getElementById('current-mode-label');
const activeTimerDisplay = document.getElementById('active-timer-display');
const btnSwitchMode = document.getElementById('btn-switch-mode');
const switchModalText = document.getElementById('switch-modal-text');
const btnTimerToggle = document.getElementById('btn-timer-toggle');

const circleParticlesContainer = document.getElementById('circle-particles-container');
const profileImageInput = document.getElementById('profile-image-input');
const profileImagePreview = document.getElementById('profile-image-preview');
const profileUploadTop = document.querySelector('.profile-upload-top');

const PROFILE_IMAGE_STORAGE_KEY = 'profile_image_data_url';

// State
let frontTimeSec = 0; // Total front study time in seconds
let backTimeSec = 0;  // Total back study time in seconds
let activeSessionSec = 0; // Current running session time

let currentMode = null; // 'front' or 'back'
let isRunning = false;
let timerInterval = null;
let particleInterval = null;

// Helpers
function formatTime(totalSeconds) {
    const h = Math.floor(totalSeconds / 3600);
    const m = Math.floor((totalSeconds % 3600) / 60);
    const s = totalSeconds % 60;
    return `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
}

function updateDisplays() {
    totalFrontTimeDisplay.textContent = formatTime(frontTimeSec);
    totalBackTimeDisplay.textContent = formatTime(backTimeSec);
    
    measuringFrontTime.textContent = formatTime(frontTimeSec);
    measuringBackTime.textContent = formatTime(backTimeSec);
    measuringTotalTime.textContent = formatTime(frontTimeSec + backTimeSec);
    
    // activeTimerDisplay shows ONLY the time for the active session, OR total time for that mode?
    // User requested: "측정하는 화면은 가운데에 시작 버튼을 누르고 측정중인 누적 시간을 크게 표시"
    // So the large center timer shows the active session time or the overall mode time? 
    // Let's make it show the active session time, and the top bar shows the cumulated mode times.
    // Wait, "측정중인 누적 시간" implies the total cumulated time for that specific mode over all sessions + current session.
    if (currentMode === 'front') {
        activeTimerDisplay.textContent = formatTime(frontTimeSec);
        currentModeLabel.textContent = "[앞공부] 측정 중";
        btnSwitchMode.textContent = "[뒷공부]로 전환하기";
        document.body.classList.remove('mode-back');
        document.body.classList.add('mode-front');
    } else if (currentMode === 'back') {
        activeTimerDisplay.textContent = formatTime(backTimeSec);
        currentModeLabel.textContent = "[뒷공부] 측정 중";
        btnSwitchMode.textContent = "[앞공부]로 전환하기";
        document.body.classList.remove('mode-front');
        document.body.classList.add('mode-back');
    }
}

// Timer Logic
function spawnCircleParticle() {
    if (!isRunning) return;
    
    const particle = document.createElement('div');
    particle.classList.add('c-particle');
    
    // Random angle and distance
    const angle = Math.random() * Math.PI * 2;
    // timer-circle is ~230px, so radius is 115. Spawn slightly inside/outside the edge.
    const distanceStart = 90 + Math.random() * 30; 
    const distanceEnd = distanceStart + 20 + Math.random() * 40; 
    
    const sx = Math.cos(angle) * distanceStart;
    const sy = Math.sin(angle) * distanceStart;
    const dx = Math.cos(angle) * distanceEnd;
    const dy = Math.sin(angle) * distanceEnd;
    
    particle.style.setProperty('--sx', `${sx}px`);
    particle.style.setProperty('--sy', `${sy}px`);
    particle.style.setProperty('--dx', `${dx}px`);
    particle.style.setProperty('--dy', `${dy}px`);
    
    const duration = 1.2 + Math.random() * 0.8;
    particle.style.animationDuration = `${duration}s`;
    
    circleParticlesContainer.appendChild(particle);
    
    setTimeout(() => {
        particle.remove();
    }, duration * 1000);
}

function startTimer() {
    if (isRunning) return;
    isRunning = true;
    btnTimerToggle.textContent = "일시정지";
    document.body.classList.add('measuring');
    
    particleInterval = setInterval(spawnCircleParticle, 350);
    
    timerInterval = setInterval(() => {
        activeSessionSec++;
        if (currentMode === 'front') frontTimeSec++;
        if (currentMode === 'back') backTimeSec++;
        updateDisplays();
    }, 1000);
}

function pauseTimer() {
    isRunning = false;
    clearInterval(timerInterval);
    clearInterval(particleInterval);
    btnTimerToggle.textContent = "계속하기";
    document.body.classList.remove('measuring');
}

function toggleTimer() {
    if (isRunning) pauseTimer();
    else startTimer();
}

function stopMeasurement() {
    pauseTimer();
    activeSessionSec = 0;
    currentMode = null;
    document.body.classList.remove('mode-front', 'mode-back');
    
    measurementScreen.classList.add('hidden');
    initialScreen.classList.remove('hidden');
    updateDisplays();
}

// Event Listeners
document.getElementById('btn-start-measurement').addEventListener('click', () => {
    selectionModal.classList.remove('hidden');
});

document.getElementById('btn-cancel-selection').addEventListener('click', () => {
    selectionModal.classList.add('hidden');
});

document.getElementById('btn-select-front').addEventListener('click', () => {
    selectionModal.classList.add('hidden');
    initialScreen.classList.add('hidden');
    measurementScreen.classList.remove('hidden');
    
    currentMode = 'front';
    activeSessionSec = 0;
    updateDisplays();
    startTimer();
});

document.getElementById('btn-select-back').addEventListener('click', () => {
    selectionModal.classList.add('hidden');
    initialScreen.classList.add('hidden');
    measurementScreen.classList.remove('hidden');
    
    currentMode = 'back';
    activeSessionSec = 0;
    updateDisplays();
    startTimer();
});

btnTimerToggle.addEventListener('click', toggleTimer);

document.getElementById('btn-stop-measurement').addEventListener('click', stopMeasurement);

// Mode Switch
btnSwitchMode.addEventListener('click', () => {
    if (currentMode === 'front') {
        switchModalText.textContent = "[뒷공부]로 전환하시겠습니까?";
    } else {
        switchModalText.textContent = "[앞공부]로 전환하시겠습니까?";
    }
    pauseTimer(); // Auto pause on modal open
    switchModal.classList.remove('hidden');
});

document.getElementById('btn-cancel-switch').addEventListener('click', () => {
    switchModal.classList.add('hidden');
    startTimer(); // Resume
});

const flameContainer = document.getElementById('flame-container');

// Flame Particle logic
function createFlameParticles() {
    // Generate 15-20 particles
    const numParticles = Math.floor(Math.random() * 6) + 15;
    for (let i = 0; i < numParticles; i++) {
        const particle = document.createElement('div');
        particle.classList.add('flame-particle');
        
        // Randomize starting position (width of the button container)
        const startX = Math.random() * 100; // percentage
        particle.style.left = `${startX}%`;
        
        // Randomize movement (drift x and drift y upwards)
        const dx = (Math.random() - 0.5) * 100; 
        const dy = -(Math.random() * 100 + 100); 
        
        particle.style.setProperty('--dx', `${dx}px`);
        particle.style.setProperty('--dy', `${dy}px`);
        
        // Randomize animation duration slightly
        const duration = Math.random() * 0.5 + 0.5;
        particle.style.animationDuration = `${duration}s`;
        
        flameContainer.appendChild(particle);
        
        // Remove after animation completes
        setTimeout(() => {
            particle.remove();
        }, duration * 1000);
    }
}

document.getElementById('btn-confirm-switch').addEventListener('click', () => {
    switchModal.classList.add('hidden');
    
    // Switch logic
    if (currentMode === 'front') {
        currentMode = 'back';
        createFlameParticles(); // Trigger flame effect when switching TO back mode
    } else {
        currentMode = 'front';
    }
    
    activeSessionSec = 0; // Reset session counter
    updateDisplays();
    startTimer();
});

// Theme Switch Logic
const themeSelect = document.getElementById('theme-select');
themeSelect.addEventListener('change', (e) => {
    const theme = e.target.value;
    
    // Remove existing theme classes
    document.body.classList.remove('theme-dark', 'theme-orange', 'theme-skyblue');
    
    // Add new theme class if not default (light)
    if (theme !== 'light') {
        document.body.classList.add(`theme-${theme}`);
    }
});

function setProfileImage(imageUrl) {
    if (!profileImagePreview || !profileUploadTop) return;

    if (!imageUrl) {
        profileImagePreview.removeAttribute('src');
        profileUploadTop.classList.remove('has-image');
        return;
    }

    profileImagePreview.src = imageUrl;
    profileUploadTop.classList.add('has-image');
}

function loadSavedProfileImage() {
    try {
        const savedImage = localStorage.getItem(PROFILE_IMAGE_STORAGE_KEY);
        if (savedImage) {
            setProfileImage(savedImage);
        }
    } catch (error) {
        console.warn('Failed to load profile image:', error);
    }
}

if (profileImageInput) {
    profileImageInput.addEventListener('change', (event) => {
        const [file] = event.target.files || [];
        if (!file) return;

        const reader = new FileReader();
        reader.onload = () => {
            const imageDataUrl = reader.result;
            if (typeof imageDataUrl !== 'string') return;

            setProfileImage(imageDataUrl);
            try {
                localStorage.setItem(PROFILE_IMAGE_STORAGE_KEY, imageDataUrl);
            } catch (error) {
                console.warn('Failed to persist profile image:', error);
            }
        };
        reader.readAsDataURL(file);
    });
}

// Init
updateDisplays();
loadSavedProfileImage();

// ==========================================
// Mini-Game: Makethe르페 Logic
// ==========================================

// Elements
const initialScreenEl = document.getElementById('initial-screen');
const minigameScreen = document.getElementById('minigame-screen');
const btnEnterMinigame = document.getElementById('btn-enter-minigame');
const btnExitMinigame = document.getElementById('btn-exit-minigame');

const mgDialogue = document.getElementById('mg-dialogue');
const mgTargetStack = document.getElementById('mg-target-stack');
const mgBuildStack = document.getElementById('mg-build-stack');
const mgScoreDisplay = document.getElementById('mg-score-display');
const mgRoundDisplay = document.getElementById('mg-round');
const mgOrderTimeDisplay = document.getElementById('mg-order-time');
const ingButtonsContainer = document.querySelector('.ing-buttons');
const ingButtons = document.querySelectorAll('.ing-btn');
const btnMgServe = document.getElementById('btn-mg-serve');
const btnMgReset = document.getElementById('btn-mg-reset');

// Game State
const PIXEL_INGREDIENTS = ['cereal', 'vanilla', 'choco', 'berry', 'cherry', 'wafer'];
let targetOrder = [];
let currentBuild = [];
let gameScore = 0;
let isEvaluating = false;

// Time Attack State
const MAX_ROUNDS = 10;
const ORDER_TIME_LIMIT = 10;

let currentRound = 1;
let orderTimeLeft = ORDER_TIME_LIMIT;
let gameTimerInterval = null;
let isGameActive = false;

mgScoreDisplay.textContent = gameScore;

// Helpers
function shuffleIngredientButtons() {
    const buttons = Array.from(ingButtonsContainer.children);
    buttons.sort(() => Math.random() - 0.5);
    buttons.forEach(btn => ingButtonsContainer.appendChild(btn));
}

function showDialogue(text, durationModal = null) {
    mgDialogue.textContent = text;
    mgDialogue.classList.remove('hidden');
    mgDialogue.style.animation = 'none';
    void mgDialogue.offsetWidth; // trigger reflow
    mgDialogue.style.animation = 'popIn 0.3s ease-out';
    
    if (durationModal) {
        setTimeout(() => mgDialogue.classList.add('hidden'), durationModal);
    }
}

function updateMinigameTimers() {
    mgOrderTimeDisplay.textContent = orderTimeLeft + 's';
    if (orderTimeLeft <= 3) {
        mgOrderTimeDisplay.style.color = 'red';
    } else {
        mgOrderTimeDisplay.style.color = 'inherit';
    }
}

function stopMinigame(reason) {
    isGameActive = false;
    clearInterval(gameTimerInterval);
    showDialogue(`게임 종료! (${reason}) 최종 점수: ${gameScore}점`, 5000);
}

function startGameTimer() {
    clearInterval(gameTimerInterval);
    gameTimerInterval = setInterval(() => {
        if (!isGameActive || isEvaluating) return;
        
        orderTimeLeft--;
        updateMinigameTimers();
        
        if (orderTimeLeft <= 0) {
            // Auto-submit when order time runs out
            evaluateServe();
        }
    }, 1000);
}

function generateNewOrder() {
    if (currentRound > MAX_ROUNDS) {
        stopMinigame('모든 라운드 완료');
        return;
    }
    
    targetOrder = [];
    mgTargetStack.innerHTML = '';
    orderTimeLeft = ORDER_TIME_LIMIT; // Reset order timer
    mgRoundDisplay.textContent = currentRound;
    updateMinigameTimers();
    shuffleIngredientButtons();
    
    // Generate 3 to 5 random ingredients
    const orderLength = Math.floor(Math.random() * 3) + 3;
    for (let i = 0; i < orderLength; i++) {
        const randomIng = PIXEL_INGREDIENTS[Math.floor(Math.random() * PIXEL_INGREDIENTS.length)];
        targetOrder.push(randomIng);
        
        const visualEl = document.createElement('div');
        visualEl.className = `ing-item ${randomIng}`;
        mgTargetStack.appendChild(visualEl);
    }
    showDialogue(`주문할게요! (Round ${currentRound})`, 1500);
}

function resetBuild() {
    if (isEvaluating) return;
    currentBuild = [];
    mgBuildStack.innerHTML = '';
}

function addIngredient(ingName) {
    if (isEvaluating) return;
    if (currentBuild.length >= 8) {
        showDialogue('더 이상 담을 수 없어요!', 2000);
        return;
    }
    
    currentBuild.push(ingName);
    const visualEl = document.createElement('div');
    visualEl.className = `ing-item ${ingName}`;
    mgBuildStack.appendChild(visualEl);
}

function evaluateServe() {
    if (!isGameActive || isEvaluating) return;
    isEvaluating = true;
    
    // If auto-submitted with no items
    if (currentBuild.length === 0 && orderTimeLeft > 0) {
        // user clicked serve with nothing, normally we ignore, but if forced by user, we process it as 0 points.
    }
    
    // Sequence
    showDialogue(orderTimeLeft <= 0 ? '(시간초과) 가져갈게요!' : '오 잘 먹겠습니다~');
    
    setTimeout(() => {
        showDialogue('음~');
        
        setTimeout(() => {
            // Calculate Score
            let matchScore = 0;
            const maxScore = 100;
            
            // Check exact array match
            if (JSON.stringify(targetOrder) === JSON.stringify(currentBuild)) {
                matchScore = 100;
            } else {
                // Partial scoring logic
                let correctCount = 0;
                
                // naive intersection count for partial score
                const tempTarget = [...targetOrder];
                currentBuild.forEach(ing => {
                    const idx = tempTarget.indexOf(ing);
                    if (idx > -1) {
                        correctCount++;
                        tempTarget.splice(idx, 1);
                    }
                });
                
                // Penalize for length mismatch
                const lenPenalty = Math.abs(targetOrder.length - currentBuild.length) * 10;
                matchScore = Math.max(0, Math.round((correctCount / targetOrder.length) * 100) - lenPenalty);
            }
            
            // Output dialogue based on score
            if (matchScore === 100) {
                showDialogue(`완벽해요! (${matchScore}점)`, 3000);
                gameScore += 100;
            } else if (matchScore >= 50) {
                showDialogue(`음 그럭저럭 먹을만하네요. (${matchScore}점)`, 3000);
                gameScore += 10;
            } else {
                showDialogue(`이게 뭐죠...? (${matchScore}점)`, 3000);
            }
            
            mgScoreDisplay.textContent = gameScore;
            localStorage.setItem('mg_score', gameScore); 
            
            setTimeout(() => {
                isEvaluating = false;
                currentRound++; // increment round
                if (currentRound > MAX_ROUNDS) {
                    stopMinigame('모든 라운드 완료');
                } else {
                    resetBuild();
                    generateNewOrder();
                }
            }, 3000);
            
        }, 1500);
    }, 1500);
}

// Events
btnEnterMinigame.addEventListener('click', () => {
    initialScreenEl.classList.add('hidden');
    minigameScreen.classList.remove('hidden');
    
    // Hide theme selector safely
    document.querySelector('.theme-selector').style.display = 'none';
    
    // Reset Game State for new play
    gameScore = 0;
    currentRound = 1;
    isGameActive = true;
    isEvaluating = false;
    mgScoreDisplay.textContent = gameScore;
    
    resetBuild();
    generateNewOrder();
    startGameTimer();
});

btnExitMinigame.addEventListener('click', () => {
    isGameActive = false;
    clearInterval(gameTimerInterval);
    
    minigameScreen.classList.add('hidden');
    initialScreenEl.classList.remove('hidden');
    document.querySelector('.theme-selector').style.display = 'flex';
});

ingButtons.forEach(btn => {
    btn.addEventListener('click', (e) => {
        const ing = e.target.getAttribute('data-ing');
        addIngredient(ing);
    });
});

btnMgServe.addEventListener('click', evaluateServe);
btnMgReset.addEventListener('click', resetBuild);
