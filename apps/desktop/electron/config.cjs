const DESKTOP_PORT = 56970;

function desktopBaseUrl(port = DESKTOP_PORT) {
  return `http://127.0.0.1:${port}`;
}

module.exports = { DESKTOP_PORT, desktopBaseUrl };
