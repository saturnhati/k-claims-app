try {
  var validThemes = [
    "neogreen", "whitenoise", "minsung", "frostbyte", "ultraviolet",
    "cobaltdusk", "solarflare", "sunrise", "paper", "sakura", "mint",
    "lilac", "cherrynoir", "emeraldvoid",
  ];
  var theme = localStorage.getItem("kc-theme") || "neogreen";
  if (validThemes.indexOf(theme) < 0) theme = "neogreen";
  localStorage.setItem("kc-theme", theme);
  document.documentElement.setAttribute("data-theme", theme);
  var lightThemes = ["sunrise", "paper", "sakura", "mint", "lilac", "cherrynoir", "emeraldvoid"];
  document.documentElement.setAttribute(
    "data-light",
    lightThemes.indexOf(theme) >= 0 ? "true" : "false",
  );
  var savedLang = localStorage.getItem("kc-lang");
  if (savedLang !== "it" && savedLang !== "en") {
    var browserLang = (
      navigator.languages && navigator.languages.length
        ? navigator.languages[0]
        : navigator.language || ""
    ).toLowerCase();
    savedLang = browserLang.indexOf("it") === 0 ? "it" : "en";
  }
  document.documentElement.lang = savedLang;
} catch (e) {}
