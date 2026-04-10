const { app, BrowserWindow, ipcMain } = require("electron");
const path = require("path");
const { handleAgent } = require("./core/agent");

let win;

function createWindow() {
  win = new BrowserWindow({
    width: 1400,
    height: 850,
    webPreferences: {
      preload: path.join(__dirname, "preload.js"),
      contextIsolation: true
    }
  });

  win.loadURL("http://localhost:5173");
}

app.whenReady().then(createWindow);

ipcMain.handle("ask-ai", async (_, input) => {
  const result = await handleAgent(input);
  return result;
});