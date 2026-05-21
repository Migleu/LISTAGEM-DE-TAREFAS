function render() {

  taskList.innerHTML = "";

  const filtered = tasks.filter(t => {

    // ⭐ NOVO: modo banco de dados ignora tudo
    if (filter !== "db") {
      if (!shouldTaskAppearToday(t)) return false;
    }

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

    const diff = getDiffMinutes(task);

    if (diff !== null) {
  task.priorityLevel =
    computePriority(diff);
}

    if (
      diff !== null &&
      diff < 0 &&
      !task.completed
    ) {

      /* adiciona visual de atrasada */
      el.classList.add("overdue");

      /* muda prioridade automaticamente */
      task.priority = "high";

      /* atualiza cor da task */
      el.classList.add(`priority-${task.priority}`);
    }

    /* ===== LADO ESQUERDO ===== */
    const left = document.createElement("div");
    left.className = "task-left";

    //     const content = document.createElement("div");
    // content.className = "task-content";

    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.checked = task.completed;
    checkbox.onchange = () => toggleTask(task.id);

    const title = document.createElement("input");

function autoResizeInput(input) {

  const span =
    document.createElement("span");

  const style =
    window.getComputedStyle(input);

  span.style.position = "absolute";
  span.style.visibility = "hidden";
  span.style.whiteSpace = "pre";

  span.style.font = style.font;

  span.textContent =
    input.value || input.placeholder || "";

  document.body.appendChild(span);

  input.style.width =
    (span.getBoundingClientRect().width + 12) + "px";

  span.remove();
}

title.addEventListener("input", () => {
  autoResizeInput(title);
});

    title.className = "task-title-input";

    requestAnimationFrame(() => {
  autoResizeInput(title);
});
    title.value = task.title;

    title.type = "text";

    title.addEventListener("blur", () => {
      updateTitle(task.id, title.value);
    });

    title.addEventListener("keydown", (e) => {

      if (e.key === "Enter") {
        title.blur();
      }

    });

    const meta = document.createElement("div");
    meta.className = "task-meta";

    /* base do meta */
    if (task.requester) {

      const requester = document.createElement("span");

      requester.textContent =
        `👤 ${task.requester}`;

      meta.appendChild(requester);
    }

    if (task.date || task.time) {

      const info =
        document.createElement("span");

      let text = "";

      /* DATA */
      if (task.date) {

        const d =
          new Date(task.date);

        text +=
          `📅 ${d.toLocaleDateString("pt-BR")}`;
      }

      /* HORA */
      if (task.time) {

        if (text)
          text += " ";

        text += `🕒 ${task.time}`;
      }

      info.textContent = text;

      meta.appendChild(info);
    }

    /* adiciona prioridade inteligente */
    if (task.priorityLevel) {

      const priorityInfo = document.createElement("span");

      priorityInfo.style.color =
        task.priorityLevel.color;

      priorityInfo.style.fontWeight = "600";

      priorityInfo.style.marginLeft = "6px";

      priorityInfo.textContent =
        task.priorityLevel.label;

      meta.appendChild(priorityInfo);
    }

    const tags = document.createElement("div");
    tags.className = "tags";
    (task.tags || []).forEach(t => {

      const tag = document.createElement("span");

      tag.className = "tag";

      tag.textContent = `#${t}`;

      tags.appendChild(tag);

    });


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

    const textWrap = document.createElement("div");
    textWrap.className = "task-text";

    textWrap.appendChild(title);
    textWrap.appendChild(meta);
    textWrap.appendChild(tags);

    left.appendChild(checkbox);
    left.appendChild(textWrap);

    el.appendChild(left);
    el.appendChild(edit);
    el.appendChild(del);
    // el.appendChild(content);



    taskList.appendChild(el);
  });

  initDrag();
  updateProgress();
}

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