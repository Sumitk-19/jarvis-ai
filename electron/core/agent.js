const axios = require("axios");
const { exec } = require("child_process");
const fs = require("fs");
const path = require("path");
const os = require("os");

async function callModel(prompt) {
  try {
    const res = await axios.post(
      "http://localhost:11434/api/generate",
      {
        model: "llama3:8b",
        prompt,
        stream: false
      },
      { timeout: 120000 }
    );

    return res.data?.response || "";
  } catch (err) {
    console.log("MODEL ERROR:", err.response?.data || err.message);
    return "";
  }
}

function extractJSON(text) {
  if (!text) return null;

  const match = text.match(/\{[\s\S]*\}/);
  if (!match) return null;

  try {
    return JSON.parse(match[0]);
  } catch {
    return null;
  }
}

async function executeAction(actionObj) {
  if (!actionObj || !actionObj.action) {
    return "Invalid action format.";
  }

  const { action, parameters } = actionObj;

  switch (action) {

    case "open_app":
      return openApp(parameters?.name);

    case "create_folder":
      return createFolder(parameters?.name);

    case "create_file":
      return createFile(parameters?.name, parameters?.content);

    default:
      return `Unknown action: ${action}`;
  }
}

function openApp(name) {
  if (!name) return "App name missing.";

  const platform = process.platform;

  let command;

  if (platform === "win32") {
    command = `start ${name}`;
  } else if (platform === "darwin") {
    command = `open -a ${name}`;
  } else {
    command = name;
  }

  exec(command);

  return `${name} launched.`;
}

function createFolder(folderName) {
  if (!folderName) return "Folder name missing.";

  const folderPath = path.join(os.homedir(), folderName);

  if (!fs.existsSync(folderPath)) {
    fs.mkdirSync(folderPath);
  }

  return `Folder created at ${folderPath}`;
}

function createFile(filePath, content = "") {
  if (!filePath) return "File name missing.";

  const fullPath = path.join(os.homedir(), filePath);

  fs.writeFileSync(fullPath, content);

  return `File created at ${fullPath}`;
}

async function handleAgent(userInput) {
  const prompt = `
You are JARVIS, a desktop AI system agent.

If the user wants to open apps, create files, or system operations:
Respond ONLY in JSON like this:

{
  "action": "open_app",
  "parameters": { "name": "chrome" }
}

Do not explain.
Do not add text before or after JSON.

If normal conversation → reply naturally.

User: ${userInput}
Assistant:
`;

  const modelOutput = await callModel(prompt);

  if (!modelOutput) {
    return "No response received.";
  }

  const json = extractJSON(modelOutput);

  if (json) {
    const result = await executeAction(json);
    return result;
  }

  return modelOutput.trim();
}

module.exports = { handleAgent };