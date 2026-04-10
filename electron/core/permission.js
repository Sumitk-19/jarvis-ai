let pendingAction = null;

function requestPermission(win, label, action) {
  pendingAction = action;
  win.webContents.send("permission-request", label);
}

function handlePermissionResponse(approved) {
  if (approved && pendingAction) {
    pendingAction();
  }
  pendingAction = null;
}

module.exports = { requestPermission, handlePermissionResponse };