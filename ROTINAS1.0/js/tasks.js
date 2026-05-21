function addTask() {
  const text = taskInput.value.trim();

  if (!text) return; // evita tarefas vazias

  tasks.unshift(createTask(text));

  taskInput.value = "";

  saveTasks(tasks);     // salva no navegador
  render();   // redesenha UI
  updateProgress(); // atualiza barra
  taskInput.focus();
}

function toggleTask(id) {
  const task = tasks.find(t => t.id === id);
  if (!task) return;

  capturePositions();

  task.completed = !task.completed;

  /* recorrente salva data */
  if (task.completed) {

    task.completedAt =
      new Date().toDateString();
  }

  saveTasks(tasks);

  const el = document.querySelector(`[data-id="${id}"]`);
  if (el) {
    el.classList.toggle("completed", task.completed);
    el.querySelector("input").checked = task.completed;
  }

  reorder();
  updateProgress();
}

function checkAll() {

  openConfirmModal(
    () => {

      capturePositions();

      tasks.forEach(t => {
        t.completed = true;
      });

      saveTasks(tasks);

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

      saveTasks(tasks);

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

      saveTasks(tasks);

      document
        .querySelectorAll(".task.completed")
        .forEach(el => el.remove());

      reorder();
      updateProgress();

    },

    "Deseja remover todas as tarefas concluídas?"
  );
}

function updatePriority(id, value) {
  const task = tasks.find(t => t.id === id);
  if (!task) return;

  capturePositions();

  task.priority = value;
  saveTasks(tasks);

  const el = document.querySelector(`[data-id="${id}"]`);
  if (el) el.dataset.priority = value;

  reorder();
}


function deleteTask(id) {

  openConfirmModal(

    () => {

      capturePositions();

      /* remove do array */
      tasks = tasks.filter(t => t.id !== id);

      saveTasks(tasks);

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




/* =========================================================
    EDITAR TÍTULO INLINE
========================================================= */

function updateTitle(id, value) {
  const task = tasks.find(t => t.id === id);
  if (!task) return;

  const text = value.trim();

  if (!text) return deleteTask(id);

  task.title = text;
  saveTasks(tasks);
}


function setFilter(value) {
  filter = value;

  document.querySelectorAll(".filters button").forEach(btn => {
    btn.classList.remove("active");
  });

  document
    .querySelector(`[data-filter="${value}"]`)
    ?.classList.add("active");

  render();
}

function shouldTaskAppearToday(task) {

  /* diária */
  if (task.repeatDaily)
    return true;

  /* sem repetição */
  if (
    !task.repeatDays ||
    task.repeatDays.length === 0
  ) {
    return true;
  }

  const today =
    new Date().getDay();

  return task.repeatDays.includes(today);
}