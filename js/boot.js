// ============================================
// KING COLLECTION — boot.js
// Runs in <head> before first paint: restores the saved theme and defines
// imgFail for the inline onerror="imgFail(this)" handlers in the pages.
// One shared file (not copy-pasted inline in each page) so the three pages
// can't drift apart.
// ============================================

// localStorage can throw (private mode / blocked storage). If the read
// throws, the whole script dies and imgFail is never defined, so every
// onerror="imgFail(this)" below would throw too — stay on the default
// dark theme instead. The stored value is also validated: a hand-edited
// value (e.g. "banana") would set data-theme to something with no matching
// CSS rules, leaving the page unstyled.
let savedTheme = null;
try { savedTheme = localStorage.getItem('theme'); } catch (e) {}
var bootTheme = savedTheme === 'light' || savedTheme === 'dark' ? savedTheme : 'dark';
document.documentElement.setAttribute('data-theme', bootTheme);
// The theme-color meta is static HTML (dark), so a saved light theme got
// a dark browser address bar until main.js ran at the end of <body> — and
// kept it if main.js ever failed to load. Sync it here, before first
// paint; the values match the --bg variables in css/style.css and the
// pair updateThemeIcons() in main.js toggles between.
var themeMeta = document.querySelector('meta[name="theme-color"]');
if (themeMeta) themeMeta.setAttribute('content', bootTheme === 'light' ? '#f6f6f4' : '#0a0a0a');
// Hide the broken image and mark its frame as a labelled placeholder.
// The closest() guard matters: imgFail runs from inline onerror handlers,
// so if it threw (very old engine without Element.closest, or a detached
// node), the broken-image icon would stay and every later image error on
// the page would throw too.
function imgFail(el) {
  el.style.display = 'none';
  var w = el.closest ? el.closest('.ph-wrap') : null;
  if (w) w.classList.add('ph');
}
