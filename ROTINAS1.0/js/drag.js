
function initDrag() {

  if (filter !== "all") return;
  document.querySelectorAll(".task").forEach(item => {

    item.addEventListener("dragstart", () => {
      item.classList.add("dragging");
    });

    item.addEventListener("dragend", () => {
      item.classList.remove("dragging");

      const ids = [...taskList.children].map(el => el.dataset.id);
      const reordered = ids.map(id =>
        tasks.find(t => t.id === id)
      );

      const hidden = tasks.filter(
        t => !ids.includes(t.id)
      );

      tasks = [...reordered, ...hidden];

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