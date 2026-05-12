/* =========================================================
    ESTADO GLOBAL (MEMÓRIA DO SISTEMA)
========================================================= */

let selectedTaskId = null;   // tarefa selecionada na UI
let editingTask = null;      // tarefa em edição no modal

const taskList = document.getElementById("taskList");
const taskInput = document.getElementById("taskInput");

/*
  tasks = banco de dados local (localStorage)
  filter = filtro atual (all / active / done)
  search = texto da busca
*/
let tasks = JSON.parse(localStorage.getItem("tasks")) || [];
tasks = tasks.map(task => ({
  ...task,
  notified: task.notified || {
    warning: false,
    due: false,
    overdue: false
  }
}));
let filter = "all";
let search = "";

/* guarda posições para animação FLIP */
let positions = new Map();


/* =========================================================
    SALVAR NO NAVEGADOR (LOCAL STORAGE)
========================================================= */

function save() {
  localStorage.setItem("tasks", JSON.stringify(tasks));
}


/* =========================================================
    ADICIONAR TAREFA
========================================================= */

function addTask() {
  const text = taskInput.value.trim();

  if (!text) return; // evita tarefas vazias

  tasks.unshift({
  id: crypto.randomUUID(),
  title: text,
  completed: false,
  priority: "medium",
  requester: "",
  deadline: "",
  tags: [],

  /* =========================================================
     CONTROLE DE NOTIFICAÇÃO (EVITA SPAM)
  ========================================================= */
  notified: {
    warning: false,
    due: false,
    overdue: false
  }
});

  taskInput.value = "";

  save();     // salva no navegador
  render();   // redesenha UI
  updateProgress(); // atualiza barra
  taskInput.focus();
}

/* ENTER adiciona tarefa */
taskInput.addEventListener("keydown", (e) => {
  if (e.key === "Enter") addTask();
});


/* =========================================================
    BUSCA (FILTRO POR TEXTO)
========================================================= */

document.getElementById("searchInput").addEventListener("input", (e) => {
  search = e.target.value.toLowerCase();
  render();
});


/* =========================================================
    FILTRO (TODAS / ATIVAS / CONCLUÍDAS)
========================================================= */

function setFilter(value) {
  filter = value;

  document.querySelectorAll(".filters button").forEach(btn => {
    btn.classList.remove("active");
  });

  document.querySelector(`[data-filter="${value}"]`)?.classList.add("active");

  render();
}


/* =========================================================
    SISTEMA FLIP (ANIMAÇÃO SUAVE DE MOVIMENTO)
========================================================= */

/*
  FLIP = First, Last, Invert, Play
  Serve para animar mudanças de posição sem "piscar"
*/

function capturePositions() {
  document.querySelectorAll(".task").forEach(el => {
    positions.set(el.dataset.id, el.getBoundingClientRect());
  });
}

function animateFlip() {
  document.querySelectorAll(".task").forEach(el => {
    const first = positions.get(el.dataset.id);
    if (!first) return;

    const last = el.getBoundingClientRect();

    const dx = first.left - last.left;
    const dy = first.top - last.top;

    el.animate([
      { transform: `translate(${dx}px, ${dy}px)` },
      { transform: "translate(0,0)" }
    ], {
      duration: 120,
      easing: "ease"
    });
  });
}


/* =========================================================
    REORDENAÇÃO VISUAL (MOVE ELEMENTOS NA TELA)
========================================================= */

function reorder() {
  const sorted = [...taskList.children].sort((a, b) => {
    const ta = tasks.find(t => t.id === a.dataset.id);
    const tb = tasks.find(t => t.id === b.dataset.id);

    /* concluídas vão para baixo */
    if (ta.completed !== tb.completed) {
      return ta.completed - tb.completed;
    }

    return 0; // mantém ordem manual (drag & drop)
  });

  const fragment = document.createDocumentFragment();
  sorted.forEach(el => fragment.appendChild(el));

  taskList.appendChild(fragment);

  animateFlip();
}


/* =========================================================
    TOGGLE (MARCAR / DESMARCAR TAREFA)
========================================================= */

function toggleTask(id) {
  const task = tasks.find(t => t.id === id);
  if (!task) return;

  capturePositions();

  task.completed = !task.completed;

  save();

  const el = document.querySelector(`[data-id="${id}"]`);
  if (el) {
    el.classList.toggle("completed", task.completed);
    el.querySelector("input").checked = task.completed;
  }

  reorder();
  updateProgress();
}

/* =========================================================
    TOGGLE (MARCAR TODAS AS TAREFAS)
========================================================= */

function checkAll() {

  openConfirmModal(
    () => {

      capturePositions();

      tasks.forEach(t => {
        t.completed = true;
      });

      save();

      document.querySelectorAll(".task").forEach(el => {

        el.classList.add("completed");

        const cb = el.querySelector("input");

        if (cb) cb.checked = true;
      });

      reorder();
      updateProgress();

    },

    "Deseja marcar todas as tarefas como concluídas?"
  );
}

/* =========================================================
    TOGGLE (DESMARCAR TODAS AS TAREFAS)
========================================================= */

function uncheckAll() {

  openConfirmModal(
    () => {

      capturePositions();

      tasks.forEach(t => {
        t.completed = false;
      });

      save();

      document.querySelectorAll(".task").forEach(el => {

        el.classList.remove("completed");

        const cb = el.querySelector("input");

        if (cb) cb.checked = false;
      });

      reorder();
      updateProgress();

    },

    "Deseja desmarcar todas as tarefas?"
  );
}

/* =========================================================
    TOGGLE (EXCLUIR AS MARCADAS)
========================================================= */

function clearCompleted() {

  openConfirmModal(
    () => {

      capturePositions();

      tasks = tasks.filter(t => !t.completed);

      save();

      document
        .querySelectorAll(".task.completed")
        .forEach(el => el.remove());

      reorder();
      updateProgress();

    },

    "Deseja remover todas as tarefas concluídas?"
  );
}

/* =========================================================
    MODAL GLOBAL DE CONFIRMAÇÃO
========================================================= */

let confirmAction = null;

/* abre modal */
function openConfirmModal(action, message) {

  confirmAction = action;

  document.getElementById("confirmMessage").textContent =
    message;

  document
    .getElementById("confirmModal")
    .classList.remove("hidden");
}

/* fecha modal */
function closeConfirmModal() {

  confirmAction = null;

  document
    .getElementById("confirmModal")
    .classList.add("hidden");
}

/* executa ação confirmada */
function confirmModalAction() {

  if (typeof confirmAction === "function") {
    confirmAction();
  }

  closeConfirmModal();
}

/* =========================================================
    PRIORIDADE
========================================================= */

function updatePriority(id, value) {
  const task = tasks.find(t => t.id === id);
  if (!task) return;

  capturePositions();

  task.priority = value;
  save();

  const el = document.querySelector(`[data-id="${id}"]`);
  if (el) el.dataset.priority = value;

  reorder();
}


/* =========================================================
    DELETE (REMOVER TAREFA)
========================================================= */

function deleteTask(id) {

  /* salva id temporariamente */
  selectedTaskId = id;

  /* abre modal personalizado */
  document
    .getElementById("confirmModal")
    .classList.remove("hidden");
}

/* confirma exclusão */
/* =========================================================
    EXCLUIR TAREFA
========================================================= */

function deleteTask(id) {

  openConfirmModal(

    () => {

      capturePositions();

      /* remove do array */
      tasks = tasks.filter(t => t.id !== id);

      save();

      /* remove do DOM */
      const el = document.querySelector(
        `[data-id="${id}"]`
      );

      if (el) {
        el.remove();
      }

      reorder();
      updateProgress();

    },

    "Deseja realmente excluir esta tarefa?"
  );
}

/* fecha modal */
function closeConfirmModal() {

  selectedTaskId = null;

  document
    .getElementById("confirmModal")
    .classList.add("hidden");
}


/* =========================================================
    EDITAR TÍTULO INLINE
========================================================= */

function updateTitle(id, value) {
  const task = tasks.find(t => t.id === id);
  if (!task) return;

  const text = value.trim();

  if (!text) return deleteTask(id);

  task.title = text;
  save();
}


/* =========================================================
    RENDER (RECONSTRUIR INTERFACE)
========================================================= */

function render() {
  taskList.innerHTML = "";

  const filtered = tasks.filter(t => {
    const matchSearch =
      t.title.toLowerCase().includes(search) ||
      (t.tags || []).some(tag => tag.includes(search));

    if (!matchSearch) return false;

    if (filter === "active") return !t.completed;
    if (filter === "done") return t.completed;

    return true;
  });

  document.getElementById("taskCounter").textContent =
    `${filtered.length} tarefa(s)`;

  filtered.forEach(task => {
    const el = document.createElement("div");

    el.className = "task";
    el.dataset.id = task.id;
    el.dataset.priority = task.priority;
    el.draggable = true;

    if (task.completed) el.classList.add("completed");

    /* =========================================================
   VERIFICA SE O HORÁRIO JÁ PASSOU
========================================================= */

const now = new Date();

const deadline = task.deadline ? new Date(task.deadline) : null;

let diffMinutes = null;

if (deadline) {
  diffMinutes = Math.floor((deadline - now) / 60000);

  task.priorityLevel = {
    label:
      diffMinutes < 0 ? "crítica" :
      diffMinutes <= 30 ? "alta" :
      diffMinutes <= 120 ? "média" : "baixa",

    color:
      diffMinutes < 0 ? "#ff2f55" :
      diffMinutes <= 30 ? "#ff4d67" :
      diffMinutes <= 120 ? "#ffb300" : "#4caf50"
  };
}

const currentTime =
  now.getHours().toString().padStart(2, "0") +
  ":" +
  now.getMinutes().toString().padStart(2, "0");

/*
  Exemplo:
  currentTime = "14:35"
*/

if (
  task.deadline &&
  task.deadline < currentTime &&
  !task.completed
) {

  /* adiciona visual de atrasada */
  el.classList.add("overdue");

  /* muda prioridade automaticamente */
 

  /* atualiza cor da task */
  el.dataset.priority = "high";

  save();
}

    /* ===== LADO ESQUERDO ===== */
    const left = document.createElement("div");
    left.className = "task-left";

    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.checked = task.completed;
    checkbox.onchange = () => toggleTask(task.id);

    const title = document.createElement("span");
    title.className = "task-title";
    title.textContent = task.title;
    title.contentEditable = true;
    title.onblur = () => updateTitle(task.id, title.textContent);

  const meta = document.createElement("div");
meta.className = "task-meta";

/* base do meta */
meta.innerHTML = `
  ${task.requester ? `👤 ${task.requester}` : ""}
  ${task.deadline ? `⏰ ${task.deadline}` : ""}
`;

/* adiciona prioridade inteligente */
if (task.priorityLevel) {
  meta.innerHTML += `
    <span style="
      color:${task.priorityLevel.color};
      font-weight:600;
      margin-left:6px;
    ">
      ${task.priorityLevel.label}
    </span>
  `;
}

    const tags = document.createElement("div");
    tags.className = "tags";
    tags.innerHTML = (task.tags || [])
      .map(t => `<span class="tag">#${t}</span>`)
      .join("");

    const priority = document.createElement("select");

const autoLabel = task.priorityLevel?.label;

priority.innerHTML = `
  <option value="low">Baixa</option>
  <option value="medium">Média</option>
  <option value="high">Alta</option>
`;

priority.value = task.priority || "medium";
priority.onchange = () => updatePriority(task.id, priority.value);

    /* ===== BOTÕES ===== */
    const del = document.createElement("button");
    del.textContent = "🗑️";
    del.className = "delete";
    del.onclick = () => deleteTask(task.id);

    const edit = document.createElement("button");
    edit.textContent = "✏️";
    edit.className = "edit";
    edit.onclick = (e) => {
      e.stopPropagation();
      openModal(task.id);
    };

    left.appendChild(checkbox);
    left.appendChild(title);
    left.appendChild(meta);
    left.appendChild(tags);
    left.appendChild(priority);

    el.appendChild(left);
    el.appendChild(edit);
    el.appendChild(del);

    taskList.appendChild(el);
  });

  initDrag();
  updateProgress();
}


/* =========================================================
    DRAG & DROP
========================================================= */

function initDrag() {
  document.querySelectorAll(".task").forEach(item => {

    item.addEventListener("dragstart", () => {
      item.classList.add("dragging");
    });

    item.addEventListener("dragend", () => {
      item.classList.remove("dragging");

      const ids = [...taskList.children].map(el => el.dataset.id);
      tasks = ids.map(id => tasks.find(t => t.id === id));

      save();
    });
  });

  taskList.ondragover = (e) => {
    e.preventDefault();

    const dragging = document.querySelector(".dragging");
    const after = getAfterElement(taskList, e.clientY);

    if (!after) taskList.appendChild(dragging);
    else taskList.insertBefore(dragging, after);
  };
}


/* =========================================================
    HELP DRAG POSITION
========================================================= */

function getAfterElement(container, y) {
  const els = [...container.querySelectorAll(".task:not(.dragging)")];

  return els.reduce((closest, child) => {
    const box = child.getBoundingClientRect();
    const offset = y - box.top - box.height / 2;

    if (offset < 0 && offset > closest.offset) {
      return { offset, element: child };
    }

    return closest;
  }, { offset: Number.NEGATIVE_INFINITY }).element;
}


/* =========================================================
    PROGRESS BAR
========================================================= */

function updateProgress() {
  const total = tasks.length;
  const done = tasks.filter(t => t.completed).length;

  const percent = total === 0
    ? 0
    : Math.round((done / total) * 100);

  const text = document.getElementById("progressText");
  const fill = document.getElementById("progressFill");

  if (text) text.textContent = `${percent}% concluído`;
  if (fill) fill.style.width = percent + "%";
}


/* =========================================================
    MODAL
========================================================= */

function openModal(taskId) {

  const task = tasks.find(t => t.id === taskId);

  if (!task) return;

  editingTask = task;

  const requesterInput = document.getElementById("editRequester");
  const deadlineInput = document.getElementById("editDeadline");
  const tagsInput = document.getElementById("editTags");

  if (requesterInput) {
    requesterInput.value = task.requester || "";
  }

  if (deadlineInput) {
    deadlineInput.value = task.deadline || "";
  }

  if (tagsInput) {
    tagsInput.value = (task.tags || []).join(", ");
  }

  document.getElementById("modal").classList.remove("hidden");
}

function closeModal() {
  editingTask = null;
  document.getElementById("modal").classList.add("hidden");
}

function saveEdit() {

  if (!editingTask) return;

  editingTask.requester =
    document.getElementById("editRequester").value;

  editingTask.deadline =
    document.getElementById("editDeadline").value;

  editingTask.tags =
    document.getElementById("editTags").value
      .split(",")
      .map(t => t.trim())
      .filter(Boolean);

  save();
  render();
  closeModal();
}


/* =========================================================
    INIT
========================================================= */

render();

/* sincroniza entre abas */
window.addEventListener("storage", () => {
  tasks = JSON.parse(localStorage.getItem("tasks")) || [];
  render();
});





/* =========================================================
    ATALHOS
========================================================= */

document.addEventListener("keydown", (e) => {

  if (
  document.activeElement.tagName === "INPUT" ||
  document.activeElement.isContentEditable
) return;

  const isCtrl = e.ctrlKey || e.metaKey; // compat Mac/Windows

  if (!isCtrl) return;

  switch (e.key.toLowerCase()) {

    /* =========================
       ADICIONAR TAREFA
    ========================== */
    case "enter":
      e.preventDefault();
      openQuickAdd();
      break;

    /* =========================
       MARCAR TODAS
    ========================== */
    case "a":
      e.preventDefault();
      checkAll();
      break;

    /* =========================
       DESMARCAR TODAS
    ========================== */
    case "d":
      e.preventDefault();
      uncheckAll();
      break;

    /* =========================
       LIMPAR CONCLUÍDAS
    ========================== */
    case "backspace":
      e.preventDefault();
      clearCompleted();
      break;

    /* =========================
       FOCO NA BUSCA
    ========================== */
    case "f":
      e.preventDefault();
      document.getElementById("searchInput")?.focus();
      break;
  }
});

/* =========================================================
    CRIAR TAREFAS PELO ATALHO (Ctrl + Enter)
========================================================= */

/* =========================================================
    QUICK ADD (ATALHO CTRL + ENTER)
========================================================= */

let quickAddOpen = false;

function openQuickAdd() {

  const modal =
    document.getElementById("quickAddModal");

  const input =
    document.getElementById("quickAddInput");

  modal.classList.remove("hidden");

  quickAddOpen = true;

  setTimeout(() => {
    input.focus();
  }, 50);
}

function closeQuickAdd() {

  const modal =
    document.getElementById("quickAddModal");

  const input =
    document.getElementById("quickAddInput");

  modal.classList.add("hidden");

  input.value = "";

  quickAddOpen = false;
}

function confirmQuickAdd() {

  const input =
    document.getElementById("quickAddInput");

  const text = input.value.trim();

  if (!text) return;

  taskInput.value = text;

  addTask();

  closeQuickAdd();
}

/* =========================================================
    ENTER CONFIRMA A NOVA TAREFA
========================================================= */

document
  .getElementById("quickAddInput")
  .addEventListener("keydown", (e) => {

    if (e.key === "Enter") {

      e.preventDefault();

      confirmQuickAdd();
    }

    /* ESC fecha modal */
    if (e.key === "Escape") {

      e.preventDefault();

      closeQuickAdd();
    }

  });





/* =========================================================
   SISTEMA DE NOTIFICAÇÕES INTELIGENTE (ANTI-SPAM)
========================================================= */

async function registerSW() {

  if (!("serviceWorker" in navigator)) {
    console.log("Service Worker não suportado");
    return;
  }

  try {

    await navigator.serviceWorker.register("./sw.js");

    console.log("Service Worker registrado");

  } catch (err) {

    console.error("Erro SW:", err);

  }
}

registerSW();

/* =========================================================
   PEDE PERMISSÃO
========================================================= */

async function requestNotificationPermission() {

  if (!("Notification" in window)) {
    console.log("Navegador não suporta notificações");
    return false;
  }

  let permission = Notification.permission;

  if (permission === "default") {
    permission = await Notification.requestPermission();
  }

  console.log("Permissão:", permission);

  return permission === "granted";
}


/* =========================================================
   MOSTRA NOTIFICAÇÃO
========================================================= */

async function notify(task, message) {

  if (!("Notification" in window)) return;

  if (Notification.permission !== "granted") {
    console.log("Permissão negada");
    return;
  }

  try {

    const registration =
      await navigator.serviceWorker.ready;

    registration.showNotification(message, {

      body: `${task.title}\nHorário: ${task.deadline}`,

      icon: "icon.png",

      badge: "icon.png",

      vibrate: [200, 100, 200],

      tag: task.id,

      renotify: true

    });

    console.log("NOTIFICAÇÃO EXIBIDA");

  } catch (err) {

    console.error("Erro notificação:", err);

  }
}


/* =========================================================
   CALCULA DIFERENÇA EM MINUTOS
========================================================= */

function getDiffMinutes(task) {

  if (!task.deadline) return null;

  if (!task.deadline.includes(":")) return null;

  const [h, m] = task.deadline.split(":").map(Number);

  if (isNaN(h) || isNaN(m)) return null;

  const now = new Date();

  const deadline = new Date();

  deadline.setHours(h, m, 0, 0);

  return Math.floor((deadline - now) / 60000);
}


/* =========================================================
   PRIORIDADE VISUAL
========================================================= */

function computePriority(diff) {

  if (diff < 0) {
    return {
      label: "atrasada",
      color: "#ff2f55"
    };
  }

  if (diff <= 30) {
    return {
      label: "alta",
      color: "#ff4d67"
    };
  }

  if (diff <= 120) {
    return {
      label: "média",
      color: "#ffb300"
    };
  }

  return {
    label: "baixa",
    color: "#4caf50"
  };
}


/* =========================================================
   SISTEMA PRINCIPAL
========================================================= */

function checkTaskDeadlines() {

  if (!("Notification" in window)) return;

  tasks.forEach(task => {

    if (task.completed) return;

    const diff = getDiffMinutes(task);

    console.log(task.title, diff);

    if (diff === null) return;

    /* garante objeto */
    if (!task.notified) {

      task.notified = {
        soon: false,
        due: false,
        overdue: false
      };
    }

    /* prioridade dinâmica */
    task.priorityLevel = computePriority(diff);


    /* =====================================================
       ⏳ FALTAM 30 MINUTOS
    ===================================================== */

    if (
      diff > 1 &&
      diff <= 30 &&
      !task.notified.soon
    ) {

      notify(task, "⏳ Prazo próximo");

      task.notified.soon = true;

      console.log("Notificação: prazo próximo");
    }


    /* =====================================================
       ⛔ CHEGOU NO HORÁRIO
    ===================================================== */

    if (
      diff >= 0 &&
      diff <= 1 &&
      !task.notified.due
    ) {

      notify(task, "⛔ Agora é o prazo");

      task.notified.due = true;

      console.log("Notificação: prazo atingido");
    }


    /* =====================================================
       🔴 ATRASOU
    ===================================================== */

    if (
      diff < 0 &&
      !task.notified.overdue
    ) {

      notify(task, "⚠️ Tarefa atrasada");

      task.notified.overdue = true;

      console.log("Notificação: atrasada");
    }

  });

  save();
}


/* =========================================================
   INICIALIZAÇÃO
========================================================= */

async function initNotifications() {

  const granted =
    await requestNotificationPermission();

  if (!granted) {
    console.log("Usuário não permitiu notificações");
    return;
  }

  console.log("Sistema iniciado");

  /* roda imediatamente */
  checkTaskDeadlines();

  /* verifica a cada minuto */
  setInterval(checkTaskDeadlines, 60000);
}


/* inicia sistema */
initNotifications();