import jwt from "jsonwebtoken";
import Doctor from "../models/doctor.js";

const JWT_SECRET = process.env.JWT_SECRET;

export default async function doctorAuth(req, res, next) {
  const authHeader = req.headers.authorization || req.headers.Authorization;

  // Check Header & Bearer format
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json({
      success: false,
      message: "Doctor Not Authorized, Token Missing",
    });
  }

  // FIXED: Spelling typo 'spilit' -> 'split'
  const token = authHeader.split(" ")[1];

  if (!token) {
    return res.status(401).json({
      success: false,
      message: "Authentication token missing",
    });
  }

  try {
    if (!JWT_SECRET) {
      console.error("JWT_SECRET is missing in environment variables");
      return res.status(500).json({
        success: false,
        message: "Server Misconfigured",
      });
    }

    // Verify Token
    const payload = jwt.verify(token, JWT_SECRET);

    // Case-insensitive role check
    if (payload.role && String(payload.role).toLowerCase() !== "doctor") {
      return res.status(403).json({
        success: false,
        message: "Access Denied (Not a doctor)",
      });
    }

    // Fetch Doctor from DB
    const doctor = await Doctor.findById(payload.id).select("-password");
    if (!doctor) {
      return res.status(401).json({
        success: false,
        message: "Doctor Not Found",
      });
    }

    // Attach doctor object to request
    req.doctor = doctor;
    req.user = doctor; // Extra fallback for controllers checking req.user

    next();
  } catch (err) {
    console.error("Doctor JWT Verification Failed:", err);
    return res.status(401).json({
      success: false,
      message: "Token invalid or expired",
    });
  }
}