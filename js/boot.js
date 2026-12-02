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
// dark theme instead.
try { document.documentElement.setAttribute('data-theme', localStorage.getItem('theme') || 'dark'); } catch (e) {}
function imgFail(el){ el.style.display='none'; var w = el.closest('.ph-wrap'); if (w) w.classList.add('ph'); }
