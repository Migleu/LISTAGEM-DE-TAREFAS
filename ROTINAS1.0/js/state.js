/* =========================================================
   ESTADO GLOBAL
========================================================= */

let tasks = loadTasks();

tasks = tasks.map(task => ({
  ...task,

  notified: task.notified || {
    soon: false,
    due: false,
    overdue: false,
    lastNotification: 0
  }
}));

let filter = "all";

let search = "";

let editingTask = null;

let selectedTaskId = null;

let positions = new Map();