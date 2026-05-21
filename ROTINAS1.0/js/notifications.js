async function notify(task, message) {

  if (!canNotify(task)) return;

  if (!("Notification" in window)) return;

  if (Notification.permission !== "granted") {
    console.log("Permissão negada");
    return;
  }

  try {

    const registration =
      await navigator.serviceWorker.ready;

    registration.showNotification(message, {

      body:
        `${task.title}
Data: ${task.date}
Hora: ${task.time}`,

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

  saveTasks(tasks);
}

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

function resetRecurringTasks() {

  const today =
    new Date().toDateString();

  tasks.forEach(task => {

    const isRecurring =
      task.repeatDaily ||
      (
        task.repeatDays &&
        task.repeatDays.length > 0
      );

    if (!isRecurring)
      return;

    if (task.lastReset === today)
      return;

    task.completed = false;

    task.notified = {
      soon: false,
      due: false,
      overdue: false
    };

    task.lastReset = today;
  });

  saveTasks(tasks);
}

async function initNotifications() {

  const granted =
    await requestNotificationPermission();

  if (!granted) {
    console.log("Usuário não permitiu notificações");
    return;
  }

  console.log("Sistema iniciado");

  /* roda imediatamente */
  resetRecurringTasks();

  checkTaskDeadlines();

  /* verifica a cada minuto */
  setInterval(checkTaskDeadlines, 60000);
}


