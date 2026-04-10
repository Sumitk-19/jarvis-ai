const { exec } = require("child_process");
const path = require("path");
const os = require("os");

function speak(text) {
  const tempFile = path.join(os.tmpdir(), "jarvis-tts.mp3");

  exec(
    `edge-tts --text "${text.replace(/"/g, '')}" --voice en-GB-RyanNeural --write-media "${tempFile}"`,
    () => {
      exec(`start "" "${tempFile}"`);
    }
  );
}

module.exports = { speak };