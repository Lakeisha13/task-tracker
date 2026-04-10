const API_BASE = 'http://localhost:5000/api/tasks';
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

let allTasks = [];

// Initialize
document.addEventListener('DOMContentLoaded', () => {
  loadDarkMode();
  loadTasks();
  loadStats();
  setInterval(loadStats, 5000);
});

// Dark mode toggle
darkModeToggle.addEventListener('click', () => {
  body.classList.toggle('light-mode');
  localStorage.setItem('darkMode', body.classList.contains('light-mode') ? 'light' : 'dark');
  updateDarkModeIcon();
});

function updateDarkModeIcon() {
  const isLight = body.classList.contains('light-mode');
  darkModeToggle.innerHTML = isLight ? '<i class="fas fa-sun"></i><span>Light</span>' : '<i class="fas fa-moon"></i><span>Dark</span>';
}

function loadDarkMode() {
  const savedMode = localStorage.getItem('darkMode');
  if (savedMode === 'light') {
    body.classList.add('light-mode');
  }
  updateDarkModeIcon();
}

// Task form submission
taskForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  const title = document.getElementById('title').value;
  const description = document.getElementById('description').value;
  const deadline = document.getElementById('deadline').value;
  const priority = document.getElementById('priority').value;
  const category = document.getElementById('category').value;
  const color = document.getElementById('color').value;
  const status = 'Pending';

  const task = { title, description, deadline, priority, category, color, status };

  try {
    const response = await fetch(API_BASE, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(task)
    });
    if (response.ok) {
      showMessage('Task added successfully! 🎉', 'success');
      taskForm.reset();
      loadTasks();
      loadStats();
    } else {
      const error = await response.json();
      showMessage(error.message, 'error');
    }
  } catch (error) {
    showMessage('Error adding task. Please try again.', 'error');
  }
});

// Search and filter
searchInput.addEventListener('input', filterTasks);
statusFilter.addEventListener('change', filterTasks);
priorityFilter.addEventListener('change', filterTasks);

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

// Load stats
async function loadStats() {
  try {
    const response = await fetch(API_BASE);
    const tasks = await response.json();
    
    const total = tasks.length;
    const completed = tasks.filter(t => t.status === 'Completed').length;
    const pending = tasks.filter(t => t.status === 'Pending').length;

    document.getElementById('totalTasks').textContent = total;
    document.getElementById('completedTasks').textContent = completed;
    document.getElementById('pendingTasks').textContent = pending;
    document.getElementById('completionRate').textContent = total === 0 ? '0%' : Math.round((completed / total) * 100) + '%';
  } catch (error) {
    console.error('Error loading stats:', error);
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

// Display tasks
function displayTasks(tasks) {
  tasksContainer.innerHTML = '';

  if (tasks.length === 0) {
    return;
  }

  tasks.forEach(task => {
    const taskCard = createTaskCard(task);
    tasksContainer.appendChild(taskCard);
  });
}

function createTaskCard(task) {
  const card = document.createElement('div');
  card.className = `task-card bg-gray-800 rounded-xl p-6 shadow-lg ${task.status === 'Completed' ? 'completed' : ''} border border-gray-700`;
  
  const deadline = task.deadline ? new Date(task.deadline) : null;
  const deadlineText = getDeadlineText(deadline);
  const deadlineClass = getDeadlineClass(deadline);

  const priorityIcon = task.priority === 'High' ? '🔴' : task.priority === 'Medium' ? '🟡' : '🟢';

  card.innerHTML = `
    <div class="flex items-start justify-between mb-3">
      <div class="flex-1">
        <h3 class="text-lg font-bold task-title text-white mb-1">${task.title}</h3>
        <div class="flex flex-wrap gap-2">
          ${task.category ? `<span class="category-tag">${task.category}</span>` : ''}
          <span class="priority-${task.priority.toLowerCase()} text-xs px-3 py-1 rounded-full font-bold">${priorityIcon} ${task.priority}</span>
          <span class="status-${task.status.toLowerCase()} text-xs px-3 py-1 rounded-full font-bold">${task.status}</span>
        </div>
      </div>
      <div class="color-indicator" style="background-color: ${task.color}; width: 4px; height: 60px; border-radius: 2px; margin-left: auto; margin-right: -1.5rem;"></div>
    </div>

    ${task.description ? `<p class="text-gray-300 text-sm mb-3 line-clamp-2">${escapeHtml(task.description)}</p>` : ''}

    ${deadline ? `<div class="text-sm ${deadlineClass} mb-4 flex items-center space-x-1">
      <i class="fas fa-calendar"></i>
      <span>${deadlineText}</span>
    </div>` : ''}

    <div class="flex gap-2 pt-4 border-t border-gray-700">
      <button onclick="editTask('${task._id}')" class="flex-1 bg-gradient-to-r from-purple-500 to-purple-600 hover:from-purple-600 hover:to-purple-700 text-white py-2 px-3 rounded-lg transition duration-200 text-sm font-bold flex items-center justify-center space-x-1">
        <i class="fas fa-edit"></i>
        <span>Edit</span>
      </button>
      <button onclick="toggleComplete('${task._id}', '${task.status}')" class="flex-1 bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 text-white py-2 px-3 rounded-lg transition duration-200 text-sm font-bold flex items-center justify-center space-x-1">
        <i class="fas ${task.status === 'Completed' ? 'fa-undo' : 'fa-check'}"></i>
        <span>${task.status === 'Completed' ? 'Undo' : 'Done'}</span>
      </button>
      <button onclick="deleteTask('${task._id}')" class="flex-1 bg-gradient-to-r from-red-500 to-red-600 hover:from-red-600 hover:to-red-700 text-white py-2 px-3 rounded-lg transition duration-200 text-sm font-bold flex items-center justify-center space-x-1">
        <i class="fas fa-trash"></i>
        <span>Delete</span>
      </button>
    </div>
  `;

  return card;
}

function escapeHtml(text) {
  const map = {
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#039;'
  };
  return text.replace(/[&<>"']/g, m => map[m]);
}

function getDeadlineText(deadline) {
  if (!deadline) return '';

  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const deadlineDate = new Date(deadline);
  deadlineDate.setHours(0, 0, 0, 0);

  const diffTime = deadlineDate - today;
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

  if (diffDays < 0) {
    return `Overdue: ${deadlineDate.toLocaleDateString()}`;
  } else if (diffDays === 0) {
    return 'Due today';
  } else if (diffDays === 1) {
    return 'Due tomorrow';
  } else if (diffDays <= 7) {
    return `Due in ${diffDays} days`;
  } else {
    return `Due ${deadlineDate.toLocaleDateString()}`;
  }
}

function getDeadlineClass(deadline) {
  if (!deadline) return '';

  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const deadlineDate = new Date(deadline);
  deadlineDate.setHours(0, 0, 0, 0);

  const diffDays = Math.ceil((deadlineDate - today) / (1000 * 60 * 60 * 24));

  if (diffDays < 0) {
    return 'deadline-overdue';
  } else if (diffDays === 0) {
    return 'deadline-today';
  } else {
    return 'deadline-upcoming';
  }
}

// Toggle complete
async function toggleComplete(id, currentStatus) {
  const newStatus = currentStatus === 'Completed' ? 'Pending' : 'Completed';
  try {
    const response = await fetch(`${API_BASE}/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status: newStatus })
    });
    if (response.ok) {
      if (newStatus === 'Completed') {
        showMessage('Task completed! Great job! 🎉', 'success');
        createConfetti();
      } else {
        showMessage('Task marked as pending', 'success');
      }
      loadTasks();
      loadStats();
    } else {
      const error = await response.json();
      showMessage(error.message, 'error');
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

editForm.addEventListener('submit', async (e) => {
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
      showMessage('Task updated successfully! 📝', 'success');
      closeEditModal();
      loadTasks();
      loadStats();
    } else {
      const error = await response.json();
      showMessage(error.message, 'error');
    }
  } catch (error) {
    showMessage('Error updating task', 'error');
  }
});

editModal.addEventListener('click', (e) => {
  if (e.target === editModal) {
    closeEditModal();
  }
});

// Delete task
async function deleteTask(id) {
  if (!confirm('Are you sure you want to delete this task? This action cannot be undone.')) return;

  try {
    const response = await fetch(`${API_BASE}/${id}`, {
      method: 'DELETE'
    });
    if (response.ok) {
      showMessage('Task deleted successfully! 🗑️', 'success');
      loadTasks();
      loadStats();
    } else {
      const error = await response.json();
      showMessage(error.message, 'error');
    }
  } catch (error) {
    showMessage('Error deleting task', 'error');
  }
}

// Show message
function showMessage(message, type) {
  messageDiv.innerHTML = `
    <div class="message-${type} p-4 rounded-lg backdrop-blur-md border flex items-center space-x-2">
      <i class="fas ${type === 'success' ? 'fa-check-circle' : 'fa-exclamation-circle'}"></i>
      <span>${message}</span>
    </div>
  `;
  setTimeout(() => {
    messageDiv.innerHTML = '';
  }, 3000);
}

// Update empty state
function updateEmptyState() {
  const empty = document.getElementById('emptyState');
  if (allTasks.length === 0) {
    empty.style.display = 'block';
  } else {
    empty.style.display = 'none';
  }
}

// Confetti animation
function createConfetti() {
  for (let i = 0; i < 30; i++) {
    const confetti = document.createElement('div');
    confetti.className = 'confetti';
    confetti.style.left = Math.random() * 100 + '%';
    confetti.style.backgroundColor = ['#3B82F6', '#8B5CF6', '#10B981', '#F59E0B'][Math.floor(Math.random() * 4)];
    confetti.style.animationDelay = Math.random() * 0.5 + 's';
    document.body.appendChild(confetti);
    setTimeout(() => confetti.remove(), 3000);
  }
}