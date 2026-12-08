const { app, BrowserWindow, dialog, net, protocol, session } = require("electron");
const { pathToFileURL } = require("node:url");
const { resolveResource } = require("./paths.cjs");

app.setName("Canaan");
// Automated checks always use a separate, disposable profile.
if (process.env.CANAAN_TEST_USER_DATA) app.setPath("userData", process.env.CANAAN_TEST_USER_DATA);

protocol.registerSchemesAsPrivileged([{
  scheme: "canaan",
  privileges: { standard: true, secure: true, supportFetchAPI: true, stream: true },
}]);

function openWindow() {
  const window = new BrowserWindow({
    width: 1440, height: 940, minWidth: 390, minHeight: 690,
    title: "Canaan — Le bronze et le sel", backgroundColor: "#202b30",
    autoHideMenuBar: true,
    webPreferences: { nodeIntegration: false, contextIsolation: true, sandbox: true, autoplayPolicy: "no-user-gesture-required" },
  });
  window.removeMenu();
  window.webContents.setWindowOpenHandler(() => ({ action: "deny" }));
  window.webContents.on("will-navigate", (event, url) => {
    const target = new URL(url);
    if (target.protocol !== "canaan:" || target.host !== "game") event.preventDefault();
  });
  // Same home screen as start-canaan.bat: profiles, mode, resume or new game.
  window.loadURL("canaan://game/launcher/index.html").catch((error) => {
    dialog.showErrorBox("Impossible de lancer Canaan", error.message);
    app.quit();
  });
}

app.whenReady().then(() => {
  protocol.handle("canaan", async (request) => {
    if (!["GET", "HEAD"].includes(request.method)) return new Response(null, { status: 405 });
    try {
      const file = resolveResource(app.getAppPath(), request.url);
      if (!file) return new Response(null, { status: 403 });
      return await net.fetch(pathToFileURL(file).href, { method: request.method });
    } catch {
      return new Response(null, { status: 404 });
    }
  });
  session.defaultSession.setPermissionRequestHandler((_contents, _permission, callback) => callback(false));
  session.defaultSession.setPermissionCheckHandler(() => false);
  openWindow();
  app.on("activate", () => { if (!BrowserWindow.getAllWindows().length) openWindow(); });
}).catch((error) => {
  dialog.showErrorBox("Impossible de lancer Canaan", error.message);
  app.quit();
});
app.on("window-all-closed", () => app.quit());
