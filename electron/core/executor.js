const { exec } = require("child_process");
const os = require("os");
const fs = require("fs");
const path = require("path");

function openApp(appName) {
  const platform = os.platform();

  if (platform === "win32") {
    exec(`start ${appName}`);
  } else if (platform === "darwin") {
    exec(`open -a "${appName}"`);
  } else {
    exec(appName);
  }
}

function createFile(name, content) {
  fs.writeFileSync(path.join(process.cwd(), name), content);
}

function createFolder(name) {
  fs.mkdirSync(path.join(process.cwd(), name), { recursive: true });
}

function deletePath(name) {
  fs.rmSync(path.join(process.cwd(), name), { recursive: true, force: true });
}

module.exports = {
  openApp,
  createFile,
  createFolder,
  deletePath
};