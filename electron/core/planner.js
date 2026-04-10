function extractJSON(text) {
  const match = text.match(/\{[\s\S]*\}/);
  if (!match) return null;

  try {
    return JSON.parse(match[0]);
  } catch {
    return null;
  }
}

function isMultiStep(plan) {
  return Array.isArray(plan?.steps);
}

module.exports = { extractJSON, isMultiStep };