// DOM Element References
const taskInput = document.getElementById("taskInput");
const priorityInput = document.getElementById("priority");
const categoryInput = document.getElementById("category");
const dueDateInput = document.getElementById("dueDate");
const addTaskBtn = document.getElementById("addTaskBtn");

const taskList = document.getElementById("taskList");
const searchInput = document.getElementById("searchInput");
const filterInput = document.getElementById("filter");
const sortByInput = document.getElementById("sortBy");

const totalTasks = document.getElementById("totalTasks");
const completedTasks = document.getElementById("completedTasks");
const pendingTasks = document.getElementById("pendingTasks");
const progressPercent = document.getElementById("progressPercent");
const progressRingCircle = document.getElementById("progressRingCircle");

const themeToggle = document.getElementById("themeToggle");

// Load Tasks from Local Storage
let tasks = JSON.parse(localStorage.getItem("tasks")) || [];

// Save to Local Storage
function saveTasks() {
  localStorage.setItem("tasks", JSON.stringify(tasks));
}

// Category Emoji Map Helper
function getCategoryEmoji(category) {
  switch (category) {
    case "Work": return "💼";
    case "Personal": return "👤";
    case "Shopping": return "🛒";
    case "Idea": return "💡";
    default: return "📋";
  }
}

// Relative Due Date Label Calculator
function getRelativeDateString(dateStr) {
  if (!dateStr) return "";
  
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  
  const target = new Date(dateStr);
  target.setHours(0, 0, 0, 0);
  
  const diffTime = target - today;
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  
  if (diffDays === 0) return "⌛ Today";
  if (diffDays === 1) return "⌛ Tomorrow";
  if (diffDays === -1) return "⚠️ Yesterday (Overdue)";
  if (diffDays < -1) return `⚠️ Overdue (${Math.abs(diffDays)}d ago)`;
  return `📅 In ${diffDays} days`;
}

// Overdue Checker
function isOverdue(dateStr, completed) {
  if (!dateStr || completed) return false;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const target = new Date(dateStr);
  target.setHours(0, 0, 0, 0);
  return target < today;
}

// SVG Circular Progress Offset Updater
function updateProgressRing(percent) {
  if (!progressRingCircle) return;
  const radius = progressRingCircle.r.baseVal.value;
  const circumference = radius * 2 * Math.PI; // approx 314
  progressRingCircle.style.strokeDasharray = `${circumference} ${circumference}`;
  const offset = circumference - (percent / 100) * circumference;
  progressRingCircle.style.strokeDashoffset = offset;
}

// Recalculate and Update Dashboard Stats
function updateStats() {
  const completed = tasks.filter(t => t.completed).length;
  const total = tasks.length;
  const pending = total - completed;

  totalTasks.textContent = total;
  completedTasks.textContent = completed;
  pendingTasks.textContent = pending;

  const progress = total ? Math.round((completed / total) * 100) : 0;
  progressPercent.textContent = progress + "%";
  updateProgressRing(progress);
}

// Main Render Loop
function renderTasks() {
  taskList.innerHTML = "";

  // 1. Filter Tasks
  let filtered = tasks
    .map((task, originalIndex) => ({ ...task, originalIndex }))
    .filter(task => {
      const matchesSearch = task.text.toLowerCase().includes(searchInput.value.toLowerCase());
      let matchesFilter = true;

      if (filterInput.value === "completed") {
        matchesFilter = task.completed;
      } else if (filterInput.value === "pending") {
        matchesFilter = !task.completed;
      }

      return matchesSearch && matchesFilter;
    });

  // 2. Sort Tasks
  const sortBy = sortByInput.value;
  if (sortBy === "dueDate") {
    filtered.sort((a, b) => {
      if (!a.date) return 1;
      if (!b.date) return -1;
      return new Date(a.date) - new Date(b.date);
    });
  } else if (sortBy === "priority") {
    const priorityWeight = { High: 3, Medium: 2, Low: 1 };
    filtered.sort((a, b) => (priorityWeight[b.priority] || 0) - (priorityWeight[a.priority] || 0));
  } else if (sortBy === "alphabetical") {
    filtered.sort((a, b) => a.text.localeCompare(b.text));
  } else {
    // "created" - sort by originalIndex
    filtered.sort((a, b) => a.originalIndex - b.originalIndex);
  }

  // 3. Generate HTML Content
  filtered.forEach(task => {
    const li = document.createElement("li");
    li.className = `task-item ${task.completed ? "completed" : ""}`;
    
    // Fallbacks for tasks model
    const subtasks = task.subtasks || [];
    const expanded = !!task.expanded;
    const isEditing = !!task.isEditing;

    li.innerHTML = `
      <div class="task-main-row">
        <div class="task-content">
          <div class="custom-checkbox ${task.completed ? "checked" : ""}" onclick="toggleTask(${task.originalIndex})" aria-label="Toggle task completion"></div>
          <div class="task-details">
            <div class="task-title-area">
              ${isEditing ? 
                `<input type="text" class="inline-edit-input" id="edit-input-${task.originalIndex}" value="${escapeHtml(task.text)}" onblur="saveInlineEdit(${task.originalIndex})" onkeydown="handleEditKey(event, ${task.originalIndex})">` :
                `<span class="task-title">${escapeHtml(task.text)}</span>`
              }
            </div>
            <div class="badges-container">
              <span class="badge badge-priority-${task.priority.toLowerCase()}">${task.priority}</span>
              <span class="badge badge-category-${task.category.toLowerCase()}">${getCategoryEmoji(task.category)} ${task.category}</span>
              ${task.date ? `<span class="badge badge-date ${isOverdue(task.date, task.completed) ? "overdue" : ""}">${getRelativeDateString(task.date)}</span>` : ""}
            </div>
          </div>
        </div>
        <div class="task-actions">
          <button class="action-btn btn-expand" onclick="toggleExpand(${task.originalIndex})" title="Subtasks">
            ${expanded ? "▼" : "▶"} Subtasks (${subtasks.filter(s => s.completed).length}/${subtasks.length})
          </button>
          <button class="action-btn btn-edit" onclick="toggleEdit(${task.originalIndex})" title="Edit Task">✏️</button>
          <button class="action-btn btn-delete" onclick="deleteTask(${task.originalIndex})" title="Delete Task">🗑️</button>
        </div>
      </div>
      
      ${expanded ? `
        <div class="subtasks-section">
          <div class="subtasks-header">
            <h4>Subtasks</h4>
          </div>
          <ul class="subtasks-list">
            ${subtasks.map((sub, subIdx) => `
              <li class="subtask-item ${sub.completed ? "completed" : ""}">
                <div class="subtask-content">
                  <div class="subtask-checkbox ${sub.completed ? "checked" : ""}" onclick="toggleSubtask(${task.originalIndex}, ${subIdx})"></div>
                  <span class="subtask-text">${escapeHtml(sub.text)}</span>
                </div>
                <button class="btn-delete-subtask" onclick="deleteSubtask(${task.originalIndex}, ${subIdx})" title="Delete Subtask">✕</button>
              </li>
            `).join("")}
          </ul>
          <form class="subtask-input-form" onsubmit="addSubtask(event, ${task.originalIndex})">
            <input type="text" placeholder="Add a subtask..." required autocomplete="off">
            <button type="submit" class="primary-btn">Add</button>
          </form>
        </div>
      ` : ""}
    `;

    taskList.appendChild(li);
  });

  // Focus inline edit fields if active
  const activeEditInput = document.querySelector(".inline-edit-input");
  if (activeEditInput) {
    activeEditInput.focus();
    // Move cursor to end of text
    const value = activeEditInput.value;
    activeEditInput.value = "";
    activeEditInput.value = value;
  }

  updateStats();
}

// Add New Main Task
addTaskBtn.addEventListener("click", () => {
  const text = taskInput.value.trim();
  if (text === "") return;

  tasks.push({
    text: text,
    priority: priorityInput.value,
    category: categoryInput.value,
    date: dueDateInput.value,
    completed: false,
    subtasks: [],
    expanded: false,
    isEditing: false
  });

  saveTasks();
  renderTasks();
  taskInput.value = "";
});

// Toggle Task Completion State with Confetti trigger
function toggleTask(index) {
  tasks[index].completed = !tasks[index].completed;
  
  if (tasks[index].completed && typeof confetti === "function") {
    confetti({
      particleCount: 120,
      spread: 70,
      origin: { y: 0.6 }
    });
  }

  saveTasks();
  renderTasks();
}

// Inline Edit Triggers
function toggleEdit(index) {
  // Reset all other active edits first to avoid multi-edit issues
  tasks.forEach((t, i) => {
    if (i !== index) t.isEditing = false;
  });
  
  tasks[index].isEditing = !tasks[index].isEditing;
  renderTasks();
}

function saveInlineEdit(index) {
  const input = document.getElementById(`edit-input-${index}`);
  if (input) {
    const newText = input.value.trim();
    if (newText !== "") {
      tasks[index].text = newText;
    }
  }
  tasks[index].isEditing = false;
  saveTasks();
  renderTasks();
}

function handleEditKey(event, index) {
  if (event.key === "Enter") {
    saveInlineEdit(index);
  } else if (event.key === "Escape") {
    tasks[index].isEditing = false;
    renderTasks();
  }
}

// Delete Task
function deleteTask(index) {
  tasks.splice(index, 1);
  saveTasks();
  renderTasks();
}

// Subtasks Logic
function toggleExpand(index) {
  tasks[index].expanded = !tasks[index].expanded;
  saveTasks();
  renderTasks();
}

function addSubtask(event, taskIndex) {
  event.preventDefault();
  const form = event.target;
  const input = form.querySelector("input");
  const text = input.value.trim();
  
  if (text !== "") {
    if (!tasks[taskIndex].subtasks) {
      tasks[taskIndex].subtasks = [];
    }
    tasks[taskIndex].subtasks.push({
      text: text,
      completed: false
    });
    saveTasks();
    renderTasks();
  }
}

function toggleSubtask(taskIndex, subtaskIndex) {
  const sub = tasks[taskIndex].subtasks[subtaskIndex];
  sub.completed = !sub.completed;
  saveTasks();
  renderTasks();
}

function deleteSubtask(taskIndex, subtaskIndex) {
  tasks[taskIndex].subtasks.splice(subtaskIndex, 1);
  saveTasks();
  renderTasks();
}

// Search and Filter Listeners
searchInput.addEventListener("input", renderTasks);
filterInput.addEventListener("change", renderTasks);
sortByInput.addEventListener("change", renderTasks);

// Theme Toggle Integration
const storedTheme = localStorage.getItem("theme") || "dark";
if (storedTheme === "light") {
  document.body.classList.remove("dark");
  document.body.classList.add("light");
  themeToggle.textContent = "☀️";
} else {
  document.body.classList.remove("light");
  document.body.classList.add("dark");
  themeToggle.textContent = "🌙";
}

themeToggle.addEventListener("click", () => {
  if (document.body.classList.contains("dark")) {
    document.body.classList.replace("dark", "light");
    themeToggle.textContent = "☀️";
    localStorage.setItem("theme", "light");
  } else {
    document.body.classList.replace("light", "dark");
    themeToggle.textContent = "🌙";
    localStorage.setItem("theme", "dark");
  }
});

// HTML escaping helper to prevent XSS issues when rendering input text
function escapeHtml(text) {
  const map = {
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#039;"
  };
  return text.replace(/[&<>"']/g, m => map[m]);
}

// Initial Render on Page Load
renderTasks();