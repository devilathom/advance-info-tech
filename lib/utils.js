export const CHASSIS_KEYS = [
  "chassis", "chassisno", "chassisnumber", "chasisno", "chasis", "chassis_no", "chassis_number"
];

export function normalizeVehicle(value) {
  return String(value || "").toUpperCase().replace(/[^A-Z0-9]/g, "");
}

// Nested object/array mein key dhoondho (case-insensitive, _ and space ignore)
export function findValue(obj, keys) {
  const norm = s => String(s).toLowerCase().replace(/[_\s]/g, "");
  const wanted = new Set(keys.map(norm));

  function walk(node) {
    if (node && typeof node === "object") {
      for (const [k, v] of Object.entries(node)) {
        if (wanted.has(norm(k)) && (typeof v === "string" || typeof v === "number") && String(v).trim()) {
          return String(v);
        }
        const found = walk(v);
        if (found) return found;
      }
    }
    return null;
  }
  return walk(obj);
}
