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

document
  .getElementById("quickAddInput")