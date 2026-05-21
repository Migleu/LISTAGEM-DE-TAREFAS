function createTaskMap(tasks) {

  return new Map(
    tasks.map(task => [task.id, task])
  );
}

function getDiffMinutes(task) {

  if (!task.time)
    return null;

  const now = new Date();

  let deadline;

  if (task.date) {

    deadline =
      new Date(`${task.date}T${task.time}`);

  } else {

    const [h, m] =
      task.time.split(":").map(Number);

    deadline = new Date();

    deadline.setHours(h, m, 0, 0);
  }

  if (isNaN(deadline.getTime()))
    return null;

  return Math.floor(
    (deadline - now) / 60000
  );
}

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


function canNotify(task) {

  const now = Date.now();

  const last =
    task.notified?.lastNotification || 0;

  /* 15 segundos */
  const cooldown = 15000;

  if (now - last < cooldown) {
    return false;
  }

  task.notified.lastNotification = now;

  return true;
}