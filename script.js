// Procrastination Tracker - Pure JavaScript

// DOM Elements
const timerDisplay = document.getElementById('timer');
const startBtn = document.getElementById('startBtn');
const pauseBtn = document.getElementById('pauseBtn');
const resetBtn = document.getElementById('resetBtn');
const modeText = document.getElementById('modeText');
const taskInput = document.getElementById('taskInput');
const addTaskBtn = document.getElementById('addTaskBtn');
const taskList = document.getElementById('taskList');
const distractionInput = document.getElementById('distractionInput');
const addDistractionBtn = document.getElementById('addDistractionBtn');
const distractionList = document.getElementById('distractionList');
const focusTimeSpan = document.getElementById('focusTime');
const streakSpan = document.getElementById('streak');
const quoteText = document.getElementById('quoteText');

// Timer Variables
let timeLeft = 25 * 60; // 25 minutes in seconds
let isRunning = false;
let mode = 'focus'; // 'focus' or 'break'
let timerInterval = null;
let totalFocusMinutes = 0;
let currentStreak = 0;
let lastDate = null;

// Quotes Array
const quotes = [
    "You don't have to be perfect to make progress.",
    "Small daily improvements = big results.",
    "Start where you are. Use what you have. Do what you can.",
    "Procrastination is the thief of time.",
    "Done is better than perfect.",
    "The best time to start was yesterday. The second best time is now.",
    "Focus on the step in front of you, not the whole staircase.",
    "Just 5 minutes. Start there."
];

// Tasks Array
let tasks = [];

// Distractions Array
let distractions = [];

// Load saved data
function loadData() {
    const savedTasks = localStorage.getItem('tasks');
    const savedDistractions = localStorage.getItem('distractions');
    const savedFocusTime = localStorage.getItem('focusTime');
    const savedStreak = localStorage.getItem('streak');
    const savedLastDate = localStorage.getItem('lastDate');
    
    if (savedTasks) tasks = JSON.parse(savedTasks);
    if (savedDistractions) distractions = JSON.parse(savedDistractions);
    if (savedFocusTime) totalFocusMinutes = parseInt(savedFocusTime);
    if (savedStreak) currentStreak = parseInt(savedStreak);
    if (savedLastDate) lastDate = savedLastDate;
    
    renderTasks();
    renderDistractions();
    updateStats();
    checkStreak();
}

// Save data
function saveData() {
    localStorage.setItem('tasks', JSON.stringify(tasks));
    localStorage.setItem('distractions', JSON.stringify(distractions));
    localStorage.setItem('focusTime', totalFocusMinutes);
    localStorage.setItem('streak', currentStreak);
    localStorage.setItem('lastDate', lastDate);
}

// Check daily streak
function checkStreak() {
    const today = new Date().toDateString();
    if (lastDate === today) return;
    
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    
    if (lastDate === yesterday.toDateString()) {
        currentStreak++;
    } else if (lastDate !== today) {
        currentStreak = 1;
    }
    lastDate = today;
    updateStats();
    saveData();
}

// Update stats display
function updateStats() {
    const hours = Math.floor(totalFocusMinutes / 60);
    const mins = totalFocusMinutes % 60;
    focusTimeSpan.textContent = `${hours}h ${mins}m`;
    streakSpan.textContent = currentStreak;
}

// Format time (mm:ss)
function formatTime(seconds) {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
}

// Update timer display
function updateTimerDisplay() {
    timerDisplay.textContent = formatTime(timeLeft);
}

// Show random quote
function showRandomQuote() {
    const randomIndex = Math.floor(Math.random() * quotes.length);
    quoteText.textContent = `"${quotes[randomIndex]}"`;
}

// Timer complete
function timerComplete() {
    isRunning = false;
    clearInterval(timerInterval);
    
    if (mode === 'focus') {
        totalFocusMinutes += 25;
        updateStats();
        saveData();
        alert('✅ Focus session complete! Time for a break!');
        mode = 'break';
        timeLeft = 5 * 60;
        modeText.textContent = '☕ BREAK TIME';
        modeText.className = 'badge break';
        updateTimerDisplay();
        showRandomQuote();
    } else {
        alert('🎉 Break over! Ready to focus again?');
        mode = 'focus';
        timeLeft = 25 * 60;
        modeText.textContent = '🎯 FOCUS TIME';
        modeText.className = 'badge focus';
        updateTimerDisplay();
    }
    saveData();
}

// Start timer
function startTimer() {
    if (isRunning) return;
    isRunning = true;
    
    timerInterval = setInterval(() => {
        if (timeLeft <= 0) {
            timerComplete();
        } else {
            timeLeft--;
            updateTimerDisplay();
        }
    }, 1000);
}

// Pause timer
function pauseTimer() {
    isRunning = false;
    clearInterval(timerInterval);
}

// Reset timer
function resetTimer() {
    pauseTimer();
    if (mode === 'focus') {
        timeLeft = 25 * 60;
    } else {
        timeLeft = 5 * 60;
    }
    updateTimerDisplay();
}

// Add task
function addTask() {
    const text = taskInput.value.trim();
    if (text === '') return;
    
    const task = {
        id: Date.now(),
        text: text,
        completed: false
    };
    
    tasks.push(task);
    taskInput.value = '';
    renderTasks();
    saveData();
}

// Toggle task completion
function toggleTask(id) {
    const task = tasks.find(t => t.id === id);
    if (task) {
        task.completed = !task.completed;
        renderTasks();
        saveData();
    }
}

// Delete task
function deleteTask(id) {
    tasks = tasks.filter(t => t.id !== id);
    renderTasks();
    saveData();
}

// Edit task
function editTask(id, newText) {
    const task = tasks.find(t => t.id === id);
    if (task && newText.trim()) {
        task.text = newText.trim();
        renderTasks();
        saveData();
    }
}

// Render tasks
function renderTasks() {
    if (!taskList) return;
    
    if (tasks.length === 0) {
        taskList.innerHTML = '<div class="empty-state">No tasks yet. Add one above!</div>';
        return;
    }
    
    taskList.innerHTML = tasks.map(task => `
        <div class="task-item" data-id="${task.id}">
            <input type="checkbox" ${task.completed ? 'checked' : ''} onchange="toggleTask(${task.id})">
            <span class="${task.completed ? 'completed' : ''}">${escapeHtml(task.text)}</span>
            <button class="edit-btn" onclick="editTaskPrompt(${task.id})">✏️</button>
            <button class="delete-btn" onclick="deleteTask(${task.id})">🗑️</button>
        </div>
    `).join('');
}

// Edit task with prompt
function editTaskPrompt(id) {
    const task = tasks.find(t => t.id === id);
    if (task) {
        const newText = prompt('Edit task:', task.text);
        if (newText) editTask(id, newText);
    }
}

// Add distraction
function addDistraction() {
    const text = distractionInput.value.trim();
    if (text === '') return;
    
    const distraction = {
        id: Date.now(),
        text: text,
        time: new Date().toLocaleTimeString(),
        date: new Date().toDateString()
    };
    
    distractions.unshift(distraction); // Add to beginning
    distractionInput.value = '';
    renderDistractions();
    saveData();
    showRandomQuote();
}

// Delete distraction
function deleteDistraction(id) {
    distractions = distractions.filter(d => d.id !== id);
    renderDistractions();
    saveData();
}

// Render distractions
function renderDistractions() {
    if (!distractionList) return;
    
    if (distractions.length === 0) {
        distractionList.innerHTML = '<div class="empty-state">No distractions logged! 🎉</div>';
        return;
    }
    
    distractionList.innerHTML = distractions.map(distraction => `
        <div class="distraction-item">
            <div class="distraction-text">😅 ${escapeHtml(distraction.text)}</div>
            <div class="distraction-meta">${distraction.time} - ${distraction.date}</div>
            <button class="delete-btn" onclick="deleteDistraction(${distraction.id})">🗑️</button>
        </div>
    `).join('');
}

// Helper: Escape HTML to prevent XSS
function escapeHtml(str) {
    const div = document.createElement('div');
    div.textContent = str;
    return div.innerHTML;
}

// Event Listeners
if (startBtn) startBtn.addEventListener('click', startTimer);
if (pauseBtn) pauseBtn.addEventListener('click', pauseTimer);
if (resetBtn) resetBtn.addEventListener('click', resetTimer);
if (addTaskBtn) addTaskBtn.addEventListener('click', addTask);
if (addDistractionBtn) addDistractionBtn.addEventListener('click', addDistraction);
if (taskInput) taskInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') addTask();
});
if (distractionInput) distractionInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') addDistraction();
});

// Initialize
updateTimerDisplay();
showRandomQuote();
loadData();
updateStats();