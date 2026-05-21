const repeatDailyRadio = document.getElementById("repeatDailyRadio");
const repeatCustomRadio = document.getElementById("repeatCustomRadio");
const repeatDaysBox = document.getElementById("repeatDaysBox");

function updateRepeatUI() {
  if (repeatCustomRadio.checked) {
    repeatDaysBox.classList.remove("hidden");
  } else {
    repeatDaysBox.classList.add("hidden");

    document.querySelectorAll("#repeatDaysBox button")
      .forEach(b => b.classList.remove("active"));
  }
}

function openModal(taskId) {

  const task = tasks.find(t => t.id === taskId);
  if (!task) return;

  editingTask = task;

  const priorityInput = document.getElementById("editPriority");
  const requesterInput = document.getElementById("editRequester");
  const dateInput = document.getElementById("editDate");
  const timeInput = document.getElementById("editTime");
  const tagsInput = document.getElementById("editTags");

  // preenchimento básico
  if (priorityInput) priorityInput.value = task.priority || "medium";
  if (requesterInput) requesterInput.value = task.requester || "";
  if (dateInput) dateInput.value = task.date || "";
  if (timeInput) timeInput.value = task.time || "";
  if (tagsInput) tagsInput.value = (task.tags || []).join(", ");

  // 🔥 REPETIÇÃO NOVA
  repeatDailyRadio.checked = task.repeatDaily === true;
  repeatCustomRadio.checked = !task.repeatDaily;

  updateRepeatUI();

  document.querySelectorAll("#repeatDaysBox button").forEach(btn => {
    const day = Number(btn.dataset.day);
    btn.classList.toggle(
      "active",
      (task.repeatDays || []).includes(day)
    );
  });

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

  editingTask.date =
    document.getElementById("editDate").value;

  editingTask.time =
    document.getElementById("editTime").value;

  const priorityInput =
    document.getElementById("editPriority");

  if (priorityInput) {
    editingTask.priority =
      priorityInput.value;
  }


  editingTask.tags =
    document.getElementById("editTags").value
      .split(",")
      .map(t => t.trim())
      .filter(Boolean);


  editingTask.repeatDaily = repeatDailyRadio.checked;

  editingTask.repeatDays =
    [...document.querySelectorAll("#repeatDaysBox button.active")]
      .map(btn => Number(btn.dataset.day));

 saveTasks(tasks);
  render();
  closeModal();
}

function openConfirmModal(action, message) {

  confirmAction = action;

  document.getElementById("confirmMessage").textContent =
    message;

  document
    .getElementById("confirmModal")
    .classList.remove("hidden");
}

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

let quickAddOpen = false;

let confirmAction = null;