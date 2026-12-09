// Screen-reader announcements: the status line the page reads aloud.
export function announce(statusEl, message) {
  if (statusEl) statusEl.textContent = message;
}
