const taskList =
  document.getElementById("taskList");

const taskInput =
  document.getElementById("taskInput");

/* =========================================================
   BUSCA
========================================================= */

document
  .getElementById("searchInput")
  .addEventListener("input", (e) => {

    search =
      e.target.value.toLowerCase();

    render();
  });

/* =========================================================
   ENTER ADICIONA
========================================================= */

taskInput.addEventListener("keydown", (e) => {

  if (e.key === "Enter") {
    addTask();
  }
});

/* =========================================================
   SINCRONIZA ENTRE ABAS
========================================================= */

window.addEventListener("storage", () => {
  render();
});

/* =========================================================
   INIT
========================================================= */

render();

updateProgress();

registerSW();

initNotifications();