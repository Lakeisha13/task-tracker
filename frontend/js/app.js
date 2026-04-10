const API_BASE = window.location.hostname === 'localhost' 
  ? 'http://localhost:5000/api/tasks'
  : `${window.location.origin}/api/tasks`;
let allTasks = [];
let streakCount = 0;
let totalPoints = 0;
let pomodoroMinutes = 25;
let pomodoroSeconds = 0;
let timerInterval = null;
let isTimerRunning = false;
let sessionsCompleted = 0;
let chartInstance = null;

// DOM Elements
const taskForm = document.getElementById('taskForm');
const tasksContainer = document.getElementById('tasks');
const messageDiv = document.getElementById('message');
const searchInput = document.getElementById('searchInput');
const statusFilter = document.getElementById('statusFilter');
const priorityFilter = document.getElementById('priorityFilter');
const darkModeToggle = document.getElementById('darkModeToggle');
const editModal = document.getElementById('editModal');
const editForm = document.getElementById('editForm');
const body = document.getElementById('body');
const tabButtons = document.querySelectorAll('.tab-btn');
const tabContents = document.querySelectorAll('.tab-content');
const timerDisplay = document.getElementById('timerDisplay');
const startTimerBtn = document.getElementById('startTimer');
const pauseTimerBtn = document.getElementById('pauseTimer');
const resetTimerBtn = document.getElementById('resetTimer');

// Initialize
document.addEventListener('DOMContentLoaded', () => {
  loadDarkMode();
  loadTasks();
  loadStats();
  setupEventListeners();
  setInterval(loadStats, 5000);
});

// Tab navigation
tabButtons.forEach(btn => {
  btn.addEventListener('click', () => {
    const tabName = btn.getAttribute('data-tab');
    
    // Update active button
    tabButtons.forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    btn.style.borderBottomColor = '#3B82F6';
    
    // Update active content
    tabContents.forEach(content => content.classList.add('hidden'));
    document.getElementById(tabName).classList.remove('hidden');
    
    // Load kanban when tab is opened
    if (tabName === 'kanban') {
      loadKanban();
    } else if (tabName === 'analytics') {
      loadAnalytics();
    }
  });
});

// Setup event listeners
function setupEventListeners() {
  taskForm.addEventListener('submit', addTask);
  searchInput.addEventListener('input', filterTasks);
  statusFilter.addEventListener('change', filterTasks);
  priorityFilter.addEventListener('change', filterTasks);
  darkModeToggle.addEventListener('click', toggleDarkMode);
  editForm.addEventListener('submit', submitEditForm);
  startTimerBtn.addEventListener('click', () => startPomodoro());
  pauseTimerBtn.addEventListener('click', () => pausePomodoro());
  resetTimerBtn.addEventListener('click', () => resetPomodoro());
  editModal.addEventListener('click', (e) => {
    if (e.target === editModal) closeEditModal();
  });
}

// Add task
async function addTask(e) {
  e.preventDefault();
  const title = document.getElementById('title').value;
  const description = document.getElementById('description').value;
  const deadline = document.getElementById('deadline').value;
  const priority = document.getElementById('priority').value;
  const category = document.getElementById('category').value;
  const color = document.getElementById('color').value;
  const status = document.getElementById('status').value;

  const task = { title, description, deadline, priority, category, color, status };

  try {
    const response = await fetch(API_BASE, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(task)
    });
    if (response.ok) {
      showMessage('🚀 Task launched successfully!', 'success');
      taskForm.reset();
      loadTasks();
      loadStats();
    } else {
      const error = await response.json();
      showMessage(error.message, 'error');
    }
  } catch (error) {
    showMessage('Error adding task', 'error');
  }
}

// Load tasks
async function loadTasks() {
  try {
    const response = await fetch(API_BASE);
    allTasks = await response.json();
    filterTasks();
    updateEmptyState();
  } catch (error) {
    showMessage('Error loading tasks', 'error');
  }
}

// Filter tasks
function filterTasks() {
  const search = searchInput.value.toLowerCase();
  const status = statusFilter.value;
  const priority = priorityFilter.value;

  let filtered = allTasks;

  if (search) {
    filtered = filtered.filter(task =>
      task.title.toLowerCase().includes(search) ||
      (task.description && task.description.toLowerCase().includes(search))
    );
  }

  if (status) {
    filtered = filtered.filter(task => task.status === status);
  }

  if (priority) {
    filtered = filtered.filter(task => task.priority === priority);
  }

  displayTasks(filtered);
}

// Display tasks
function displayTasks(tasks) {
  tasksContainer.innerHTML = '';

  if (tasks.length === 0) {
    return;
  }

  tasks.forEach(task => {
    const card = createTaskCard(task);
    tasksContainer.appendChild(card);
  });
}

// Create task card
function createTaskCard(task) {
  const card = document.createElement('div');
  card.className = `task-card ${task.status === 'Completed' ? 'completed' : ''}`;
  
  const deadline = task.deadline ? new Date(task.deadline) : null;
  const deadlineText = getDeadlineText(deadline);
  const deadlineClass = getDeadlineClass(deadline);

  const priorityIcon = task.priority === 'High' ? '🔴' : task.priority === 'Medium' ? '🟡' : '🟢';
  const statusIcon = task.status === 'Completed' ? '✅' : task.status === 'In Progress' ? '⚙️' : '⏳';

  card.innerHTML = `
    <div class="flex items-start justify-between mb-3">
      <div class="flex-1">
        <h3 class="text-lg font-bold task-title text-white mb-1">${escapeHtml(task.title)}</h3>
        <div class="flex flex-wrap gap-2">
          ${task.category ? `<span class="category-tag">${task.category}</span>` : ''}
          <span class="priority-${task.priority.toLowerCase()} text-xs px-3 py-1 rounded-full font-bold text-white">${priorityIcon} ${task.priority}</span>
          <span class="status-${task.status.toLowerCase().replace(' ', '-')} text-xs px-3 py-1 rounded-full font-bold">${statusIcon} ${task.status}</span>
        </div>
      </div>
      <div class="color-indicator" style="background-color: ${task.color}; width: 4px; height: 70px; border-radius: 2px; margin-left: 1rem;"></div>
    </div>

    ${task.description ? `<p class="text-gray-300 text-sm mb-3 line-clamp-2">${escapeHtml(task.description)}</p>` : ''}

    ${deadline ? `<div class="text-sm ${deadlineClass} mb-4 flex items-center space-x-1">
      <i class="fas fa-calendar"></i>
      <span>${deadlineText}</span>
    </div>` : ''}

    <div class="flex gap-2 pt-4 border-t border-gray-700 flex-wrap">
      <button onclick="editTask('${task._id}')" class="flex-1 min-w-20 bg-gradient-to-r from-purple-500 to-purple-600 hover:from-purple-600 hover:to-purple-700 text-white py-2 px-3 rounded-lg transition text-sm font-bold flex items-center justify-center space-x-1">
        <i class="fas fa-edit"></i> <span>Edit</span>
      </button>
      <button onclick="toggleStatus('${task._id}', '${task.status}')" class="flex-1 min-w-20 bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 text-white py-2 px-3 rounded-lg transition text-sm font-bold flex items-center justify-center space-x-1">
        <i class="fas fa-${task.status === 'Completed' ? 'undo' : 'check'}"></i> <span>${task.status === 'Completed' ? 'Undo' : 'Done'}</span>
      </button>
      <button onclick="deleteTask('${task._id}')" class="flex-1 min-w-20 bg-gradient-to-r from-red-500 to-red-600 hover:from-red-600 hover:to-red-700 text-white py-2 px-3 rounded-lg transition text-sm font-bold flex items-center justify-center space-x-1">
        <i class="fas fa-trash"></i> <span>Delete</span>
      </button>
    </div>
  `;

  return card;
}

// Helper functions
function escapeHtml(text) {
  const map = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#039;' };
  return text.replace(/[&<>"']/g, m => map[m]);
}

function getDeadlineText(deadline) {
  if (!deadline) return '';
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const deadlineDate = new Date(deadline);
  deadlineDate.setHours(0, 0, 0, 0);
  const diffDays = Math.ceil((deadlineDate - today) / (1000 * 60 * 60 * 24));

  if (diffDays < 0) return `Overdue: ${deadlineDate.toLocaleDateString()}`;
  if (diffDays === 0) return 'Due today';
  if (diffDays === 1) return 'Due tomorrow';
  if (diffDays <= 7) return `Due in ${diffDays} days`;
  return `Due ${deadlineDate.toLocaleDateString()}`;
}

function getDeadlineClass(deadline) {
  if (!deadline) return '';
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const deadlineDate = new Date(deadline);
  deadlineDate.setHours(0, 0, 0, 0);
  const diffDays = Math.ceil((deadlineDate - today) / (1000 * 60 * 60 * 24));

  if (diffDays < 0) return 'text-red-400 font-bold';
  if (diffDays === 0) return 'text-yellow-400 font-bold';
  return 'text-blue-400';
}

// Toggle task status
async function toggleStatus(id, currentStatus) {
  const statusMap = { 'Pending': 'In Progress', 'In Progress': 'Completed', 'Completed': 'Pending' };
  const newStatus = statusMap[currentStatus];

  try {
    const response = await fetch(`${API_BASE}/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status: newStatus })
    });
    if (response.ok) {
      if (newStatus === 'Completed') {
        showMessage('🎉 Task completed! +10 points!', 'success');
        totalPoints += 10;
        createConfetti();
      } else {
        showMessage('Task status updated!', 'success');
      }
      loadTasks();
      loadStats();
    }
  } catch (error) {
    showMessage('Error updating task', 'error');
  }
}

// Edit task
function editTask(id) {
  const task = allTasks.find(t => t._id === id);
  if (!task) return;

  document.getElementById('editTaskId').value = id;
  document.getElementById('editTitle').value = task.title;
  document.getElementById('editDescription').value = task.description || '';
  document.getElementById('editPriority').value = task.priority;
  editModal.classList.remove('hidden');
}

function closeEditModal() {
  editModal.classList.add('hidden');
}

async function submitEditForm(e) {
  e.preventDefault();
  const id = document.getElementById('editTaskId').value;
  const title = document.getElementById('editTitle').value;
  const description = document.getElementById('editDescription').value;
  const priority = document.getElementById('editPriority').value;

  try {
    const response = await fetch(`${API_BASE}/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ title, description, priority })
    });
    if (response.ok) {
      showMessage('📝 Task updated!', 'success');
      closeEditModal();
      loadTasks();
      loadStats();
    }
  } catch (error) {
    showMessage('Error updating task', 'error');
  }
}

// Delete task
async function deleteTask(id) {
  if (!confirm('Delete this task?')) return;

  try {
    const response = await fetch(`${API_BASE}/${id}`, { method: 'DELETE' });
    if (response.ok) {
      showMessage('🗑️ Task deleted!', 'success');
      loadTasks();
      loadStats();
    }
  } catch (error) {
    showMessage('Error deleting task', 'error');
  }
}

// Load stats
async function loadStats() {
  try {
    const tasks = allTasks.length > 0 ? allTasks : await (await fetch(API_BASE)).json();
    
    const total = tasks.length;
    const completed = tasks.filter(t => t.status === 'Completed').length;
    const pending = tasks.filter(t => t.status === 'Pending').length;
    const inProgress = tasks.filter(t => t.status === 'In Progress').length;

    document.getElementById('totalTasks').textContent = total;
    document.getElementById('completedTasks').textContent = completed;
    document.getElementById('pendingTasks').textContent = pending;
    document.getElementById('inProgressTasks').textContent = inProgress;
    document.getElementById('completionRate').textContent = total === 0 ? '0%' : Math.round((completed / total) * 100) + '%';
    document.getElementById('streak').textContent = streakCount;
    document.getElementById('points').textContent = totalPoints;
  } catch (error) {
    console.error('Error loading stats:', error);
  }
}

// Kanban board
function loadKanban() {
  const pending = allTasks.filter(t => t.status === 'Pending');
  const inProgress = allTasks.filter(t => t.status === 'In Progress');
  const completed = allTasks.filter(t => t.status === 'Completed');

  displayKanbanColumn('pending-column', pending);
  displayKanbanColumn('in-progress-column', inProgress);
  displayKanbanColumn('completed-column', completed);
}

function displayKanbanColumn(columnId, tasks) {
  const column = document.getElementById(columnId);
  column.innerHTML = '';

  tasks.forEach(task => {
    const card = document.createElement('div');
    card.className = 'kanban-card';
    card.draggable = true;
    card.innerHTML = `
      <h4 class="font-bold text-sm mb-2">${task.title}</h4>
      <span class="priority-${task.priority.toLowerCase()} text-xs px-2 py-1 rounded text-white">${task.priority}</span>
    `;
    column.appendChild(card);
  });
}

// Analytics
function loadAnalytics() {
  const categories = {};
  const priorities = { 'Low': 0, 'Medium': 0, 'High': 0 };

  allTasks.forEach(task => {
    categories[task.category || 'General'] = (categories[task.category || 'General'] || 0) + 1;
    priorities[task.priority]++;
  });

  // Category stats
  const categoryStats = document.getElementById('categoryStats');
  categoryStats.innerHTML = '';
  Object.entries(categories).forEach(([cat, count]) => {
    const bar = document.createElement('div');
    bar.className = 'bg-gray-700 rounded-lg p-3 flex justify-between items-center';
    bar.innerHTML = `<span>${cat}</span><span class="font-bold text-blue-400">${count} tasks</span>`;
    categoryStats.appendChild(bar);
  });

  // Priority stats
  const priorityStats = document.getElementById('priorityStats');
  priorityStats.innerHTML = '';
  Object.entries(priorities).forEach(([priority, count]) => {
    const percentage = allTasks.length === 0 ? 0 : Math.round((count / allTasks.length) * 100);
    const bar = document.createElement('div');
    bar.className = 'space-y-2';
    bar.innerHTML = `
      <div class="flex justify-between">
        <span>${priority}</span>
        <span class="font-bold">${percentage}%</span>
      </div>
      <div class="bg-gray-700 rounded-full h-2">
        <div class="bg-gradient-to-r from-blue-500 to-purple-500 h-2 rounded-full" style="width: ${percentage}%"></div>
      </div>
    `;
    priorityStats.appendChild(bar);
  });

  // Achievements
  const achievements = document.getElementById('achievements');
  achievements.innerHTML = '';
  const achievementsList = [
    { icon: '🌟', name: 'First Task', condition: allTasks.length >= 1 },
    { icon: '✨', name: 'Productive', condition: allTasks.length >= 5 },
    { icon: '🔥', name: 'Streak', condition: streakCount >= 7 },
    { icon: '⭐', name: 'Champion', condition: totalPoints >= 100 }
  ];

  achievementsList.forEach(ach => {
    if (ach.condition) {
      const badge = document.createElement('div');
      badge.className = 'achievement';
      badge.innerHTML = `<span>${ach.icon}</span><span>${ach.name}</span>`;
      achievements.appendChild(badge);
    }
  });
}

// Pomodoro timer
function startPomodoro() {
  if (isTimerRunning) return;
  isTimerRunning = true;
  timerInterval = setInterval(() => {
    if (pomodoroSeconds > 0) {
      pomodoroSeconds--;
    } else if (pomodoroMinutes > 0) {
      pomodoroMinutes--;
      pomodoroSeconds = 59;
    } else {
      clearInterval(timerInterval);
      isTimerRunning = false;
      sessionsCompleted++;
      showMessage('🎉 Pomodoro session complete! Great work!', 'success');
      createConfetti();
      resetPomodoro();
    }
    updateTimerDisplay();
  }, 1000);
}

function pausePomodoro() {
  clearInterval(timerInterval);
  isTimerRunning = false;
}

function resetPomodoro() {
  clearInterval(timerInterval);
  isTimerRunning = false;
  pomodoroMinutes = 25;
  pomodoroSeconds = 0;
  updateTimerDisplay();
  document.getElementById('sessionCount').textContent = sessionsCompleted;
}

function updateTimerDisplay() {
  const mins = String(pomodoroMinutes).padStart(2, '0');
  const secs = String(pomodoroSeconds).padStart(2, '0');
  timerDisplay.textContent = `${mins}:${secs}`;
}

// Dark mode
function toggleDarkMode() {
  body.classList.toggle('light-mode');
  localStorage.setItem('darkMode', body.classList.contains('light-mode') ? 'light' : 'dark');
  darkModeToggle.innerHTML = body.classList.contains('light-mode') ? '<i class="fas fa-sun"></i>' : '<i class="fas fa-moon"></i>';
}

function loadDarkMode() {
  const savedMode = localStorage.getItem('darkMode');
  if (savedMode === 'light') {
    body.classList.add('light-mode');
  }
}

// Messages
function showMessage(message, type) {
  messageDiv.innerHTML = `
    <div class="message-${type} flex items-center space-x-2">
      <i class="fas ${type === 'success' ? 'fa-check-circle' : 'fa-exclamation-circle'}"></i>
      <span>${message}</span>
    </div>
  `;
  setTimeout(() => { messageDiv.innerHTML = ''; }, 3000);
}

// Confetti
function createConfetti() {
  for (let i = 0; i < 50; i++) {
    const conf = document.createElement('div');
    conf.className = 'confetti';
    conf.style.left = Math.random() * 100 + '%';
    conf.style.backgroundColor = ['#3B82F6', '#8B5CF6', '#10B981', '#F59E0B'][Math.floor(Math.random() * 4)];
    conf.style.setProperty('--tx', (Math.random() - 0.5) * 200 + 'px');
    conf.style.setProperty('--ty', Math.random() * 300 + 'px');
    document.body.appendChild(conf);
    setTimeout(() => conf.remove(), 3000);
  }
}

// Empty state
function updateEmptyState() {
  const empty = document.getElementById('emptyState');
  empty.style.display = allTasks.length === 0 ? 'block' : 'none';
}