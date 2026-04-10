const fs = require("fs");
const path = require("path");

const memoryPath = path.join(__dirname, "../memory.json");

/* ================= LOAD MEMORY ================= */

function loadMemory() {
  try {
    if (!fs.existsSync(memoryPath)) {
      return [];
    }

    const data = fs.readFileSync(memoryPath, "utf-8");

    if (!data) return [];

    return JSON.parse(data);
  } catch (err) {
    console.error("Memory load error:", err);
    return [];
  }
}

/* ================= SAVE MEMORY ================= */

function saveMemory(memory) {
  try {
    fs.writeFileSync(memoryPath, JSON.stringify(memory, null, 2));
  } catch (err) {
    console.error("Memory save error:", err);
  }
}

module.exports = {
  loadMemory,
  saveMemory
};