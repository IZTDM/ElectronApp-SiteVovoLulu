const { app, BrowserWindow } = require("electron");
const { spawn } = require("child_process");
const path = require("path");

let win;
let serverProcess = null;
let serverStarted = false;

function startServer() {
  if (serverStarted) return;
  serverStarted = true;

  // Caminhos corretos para sua estrutura
  const devServer = path.join(__dirname, "adm-server", "index.js");
  const prodServer = path.join(process.resourcesPath, "adm-server", "index.js");

  const serverFile = app.isPackaged ? prodServer : devServer;

  // BINÁRIO CORRETO
  let execBin;

  if (app.isPackaged) {
    // Node interno empacotado pelo Electron Builder
    execBin = process.execPath + ".node";
  } else {
    // Node local do sistema no desenvolvimento
    execBin = process.platform === "win32" ? "node.exe" : "node";
  }

  console.log("[SERVER] Iniciando backend com:", execBin);
  console.log("[SERVER] Script:", serverFile);

  serverProcess = spawn(execBin, [serverFile], {
    cwd: app.isPackaged
      ? path.join(process.resourcesPath, "adm-server")
      : path.join(__dirname, "adm-server"),
    windowsHide: true
  });

  serverProcess.stdout.on("data", data => console.log("[SERVER]", data.toString()));
  serverProcess.stderr.on("data", data => console.error("[SERVER ERR]", data.toString()));
  serverProcess.on("close", code => console.log("[SERVER CLOSED] Código:", code));
}

function createWindow() {
  win = new BrowserWindow({
    width: 1200,
    height: 800,
    webPreferences: {
      preload: path.join(__dirname, "preload.js"),
      contextIsolation: true,
      nodeIntegration: false,
    }
  });

  win.loadFile(path.join(__dirname, "../src/index.html"));
}

app.whenReady().then(() => {
  startServer();
  createWindow();
});

app.on("before-quit", () => {
  if (serverProcess) {
    console.log("[SERVER] Encerrando backend...");
    serverProcess.kill();
  }
});

app.on("window-all-closed", () => {
  if (process.platform !== "darwin") app.quit();
});
