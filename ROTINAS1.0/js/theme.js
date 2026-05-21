const themeToggle = document.getElementById("themeToggle");

/* aplica tema salvo */
const savedTheme = localStorage.getItem("theme");

if (savedTheme === "light") {
  document.body.classList.add("light");
  themeToggle.textContent = "☀️";
} else {
  themeToggle.textContent = "🌙";
}

themeToggle.addEventListener("click", () => {

  document.body.classList.add("theme-switching");

  const isLight = document.body.classList.toggle("light");

  themeToggle.textContent = isLight ? "☀️" : "🌙";

  localStorage.setItem("theme", isLight ? "light" : "dark");

  setTimeout(() => {
    document.body.classList.remove("theme-switching");
  }, 300);
});