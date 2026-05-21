let tasks = JSON.parse(localStorage.getItem("tasks")) || [];
let filter = "all";
let editing = null;

const taskList = document.getElementById("taskList");
const taskInput = document.getElementById("taskInput");

/* SAVE */
function save() {
  localStorage.setItem("tasks", JSON.stringify(tasks));
}

/* ADD */
function addTask() {
  const text = taskInput.value.trim();
  if (!text) return;

  tasks.unshift({
    id: crypto.randomUUID(),
    title: text,
    completed: false,
    priority: "medium",
    requester: "",
    deadline: ""
  });

  taskInput.value = "";
  save();
  render();
}

taskInput.addEventListener("keydown", e => {
  if (e.key === "Enter") addTask();
});

/* FILTER */
function setFilter(value) {
  filter = value;

  document.querySelectorAll(".filters button")
    .forEach(b => b.classList.remove("active"));

  document.querySelector(`[data-filter="${value}"]`)
    ?.classList.add("active");

  render();
}

/* TOGGLE */
function toggle(id) {
  const t = tasks.find(x => x.id === id);
  t.completed = !t.completed;
  save();
  render();
}

/* DELETE */
function removeTask(id) {
  tasks = tasks.filter(t => t.id !== id);
  save();
  render();
}

/* MODAL */
function openModal(id) {
  editing = tasks.find(t => t.id === id);

  document.getElementById("editTitle").value = editing.title;
  document.getElementById("editRequester").value = editing.requester;
  document.getElementById("editDeadline").value = editing.deadline;
  document.getElementById("editPriority").value = editing.priority;

  document.getElementById("modal").classList.remove("hidden");
}

function closeModal() {
  editing = null;
  document.getElementById("modal").classList.add("hidden");
}

function saveEdit() {
  editing.title = document.getElementById("editTitle").value;
  editing.requester = document.getElementById("editRequester").value;
  editing.deadline = document.getElementById("editDeadline").value;
  editing.priority = document.getElementById("editPriority").value;

  save();
  closeModal();
  render();
}

/* OVERDUE */
function isOverdue(task) {
  if (!task.deadline || task.completed) return false;
  return new Date(task.deadline) < new Date();
}

/* RENDER */
function render() {
  taskList.innerHTML = "";

  const filtered = tasks.filter(t => {
    if (filter === "active") return !t.completed;
    if (filter === "done") return t.completed;
    return true;
  });

  filtered.forEach(task => {

    const el = document.createElement("div");
    el.className = "task";

    if (isOverdue(task)) el.classList.add("overdue");

    const left = document.createElement("div");
    left.className = "task-left";

    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.checked = task.completed;
    checkbox.onchange = () => toggle(task.id);

    const text = document.createElement("div");
    text.className = "text-block";

    const priorityMap = {
      low: "🟢 Baixa",
      medium: "🟡 Média",
      high: "🔴 Alta"
    };

    text.innerHTML = `
      <div class="title">${task.title}</div>
      <div class="sub">
        ${task.requester || "—"} • ${task.deadline || "sem prazo"}
      </div>
    `;

    const badge = document.createElement("span");
    badge.className = `badge ${task.priority}`;
    badge.textContent = priorityMap[task.priority];

    const edit = document.createElement("button");
    edit.className = "edit";
    edit.textContent = "✏️";
    edit.onclick = (e) => {
      e.stopPropagation();
      openModal(task.id);
    };

    const del = document.createElement("button");
    del.className = "delete";
    del.textContent = "🗑️";
    del.onclick = () => removeTask(task.id);

    left.appendChild(checkbox);
    left.appendChild(text);
    left.appendChild(badge);

    el.appendChild(left);
    el.appendChild(edit);
    el.appendChild(del);

    taskList.appendChild(el);
  });
}

render();

/* GLOBAL FIX (IMPORTANTE) */
window.openModal = openModal;
window.closeModal = closeModal;
window.saveEdit = saveEdit;