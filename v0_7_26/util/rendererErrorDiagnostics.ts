// Install before React mounts, including while the main menu is active.
window.addEventListener('error', (event) => {
  console.error(
    '[Unhandled renderer error]',
    event.error?.stack ?? event.message,
    JSON.stringify({
      filename: event.filename,
      line: event.lineno,
      column: event.colno,
    }),
  );
});

window.addEventListener('unhandledrejection', (event) => {
  const reason: unknown = event.reason;
  console.error(
    '[Unhandled renderer rejection]',
    reason instanceof Error ? (reason.stack ?? reason.message) : reason,
  );
});
