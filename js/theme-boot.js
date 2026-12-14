// Applies the saved theme before the page draws, so a light theme never
// flashes dark first. This is a plain (non-module) script in <head>: module
// scripts wait until the page is parsed, and the Content Security Policy
// doesn't allow inline scripts. The full list and the picker live in ui.js.
(function () {
  try {
    var saved = JSON.parse(window.localStorage.getItem('timeable.theme'));
    if (saved === 'pine' || saved === 'frost' || saved === 'fireside') {
      document.documentElement.setAttribute('data-theme', saved);
    }
  } catch (error) {
    // No saved theme (or storage is blocked): keep the default.
  }
})();
