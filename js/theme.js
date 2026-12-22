const themeKey = "portfolioMelissa-theme";
const themeButtons = [...document.querySelectorAll(".theme-toggle")];
const savedTheme = localStorage.getItem(themeKey);

function applyTheme(isDark) {
  document.body.classList.toggle("dark-mode", isDark);

  themeButtons.forEach(button => {
    button.setAttribute("aria-pressed", String(isDark));
    button.setAttribute("aria-label", isDark ? "Ativar modo claro" : "Ativar modo escuro");
    const icon = button.querySelector(".theme-toggle-icon");
    const label = button.querySelector(".theme-toggle-label");
    if (icon) icon.textContent = isDark ? "☀" : "☾";
    if (label) label.textContent = isDark ? "Modo claro" : "Modo escuro";
  });
}

applyTheme(savedTheme === "dark");

themeButtons.forEach(button => {
  button.addEventListener("click", () => {
    const isDark = !document.body.classList.contains("dark-mode");
    localStorage.setItem(themeKey, isDark ? "dark" : "light");
    applyTheme(isDark);
  });
});
