import { normalizeVehicle, findValue, CHASSIS_KEYS } from "../lib/utils.js";
import { fetchMobileParivahan } from "../lib/parivahan.js";
import { cacheGet, cacheSet } from "../lib/cache.js";

const VAHANX_API = process.env.VAHANX_API || "https://smc-vehicle-api.vercel.app/api/vehicle";
const CACHE_TTL_MS = 7 * 24 * 60 * 60 * 1000; // 7 days

export default async function handler(req, res) {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");

  if (req.method === "OPTIONS") return res.status(204).end();
  if (req.method !== "GET") {
    return res.status(405).json({ success: false, error: "Method not allowed" });
  }

  const vehicleNumber = normalizeVehicle(req.query.vehicle || req.query.vehicle_number);
  if (!vehicleNumber || vehicleNumber.length < 6 || vehicleNumber.length > 12) {
    return res.status(400).json({ success: false, error: "Invalid vehicle number" });
  }

  try {
    // 1. Vahanx API
    const vxResp = await fetch(`${VAHANX_API}?number=${encodeURIComponent(vehicleNumber)}`);
    if (!vxResp.ok) {
      return res.status(502).json({ success: false, error: "Vahanx API failed", status: vxResp.status });
    }
    const vahanxData = await vxResp.json();

    // 2. Chassis: remove ~ and spaces, take last 5
    const chassisRaw = findValue(vahanxData, CHASSIS_KEYS);
    const chassis = String(chassisRaw || "").replace(/~/g, "").replace(/\s+/g, "");
    if (chassis.length < 5) {
      return res.status(400).json({ success: false, error: "Chassis not found in vahanx response" });
    }
    const last5 = chassis.slice(-5);

    // 3. Cache check, then Parivahan lookup
    let mobileNumber = cacheGet(vehicleNumber);
    if (!mobileNumber) {
      mobileNumber = await fetchMobileParivahan(vehicleNumber, last5);
      if (mobileNumber) cacheSet(vehicleNumber, mobileNumber, CACHE_TTL_MS);
    }

    return res.status(200).json({
      success: true,
      vehicle_number: vehicleNumber,
      chassis_number: chassis,
      chassis_last5: last5,
      mobile_number: mobileNumber || "Not Available",
      vahanx: vahanxData
    });
  } catch (err) {
    return res.status(500).json({ success: false, error: "Unexpected error", message: err.message });
  }
}
