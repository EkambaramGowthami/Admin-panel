import express from "express";
import multer from "multer";
import path from "path";
import { fileURLToPath } from "url";
import Report from "../models/Report.js";
import User from "../models/User.js";
import { auth } from "../middleware/auth.js";

const router = express.Router();
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

import fs from "fs";
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    const uploadPath = path.join(__dirname, "../uploads");
    if (!fs.existsSync(uploadPath)) {
      fs.mkdirSync(uploadPath, { recursive: true });
    }
    cb(null, uploadPath);
  },
  filename: function (req, file, cb) {
    cb(null, Date.now() + "-" + file.originalname);
  }
});
const upload = multer({ storage });
async function notifyNearbyStaff(category, pointCoords, maxDistanceMeters = 5000) {
  const dept = category === "roads"
    ? "roads"
    : category === "sanitation"
    ? "sanitation"
    : "social goods";

  const candidates = await User.find({ role: "staff", department: dept });
  return candidates;
}
router.post("/add", auth, upload.array("media", 6), async (req, res) => {
  try {
    const { title, description, category, latitude, longitude } = req.body;
    const media = (req.files || []).map((f) => "/uploads/" + path.basename(f.path));

    const report = new Report({
      title,
      description,
      media,
      createdBy: req.user.id,
      category,
      location: {
        type: "Point",
        coordinates: [parseFloat(longitude), parseFloat(latitude)]
      },
      status: "not assigned"
    });

    await report.save();

    await User.findByIdAndUpdate(req.user.id, {
      $push: { postedReports: report._id }
    });

    const staff = await notifyNearbyStaff(category, report.location.coordinates, 5000);
    if (staff && staff.length > 0) {
      report.status = "assigned";
      report.assignedTo = staff[0]._id;
      await report.save();
      console.log(`Notified ${staff.length} staff members in ${category}`);
    }

    res.json({ message: "Report created", report });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
});

router.patch("/:id/status", auth, async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    const report = await Report.findById(id);
    if (!report) return res.status(404).json({ message: "Report not found" });

    if (!["staff", "admin"].includes(req.user.role)) {
      return res.status(403).json({ message: "Forbidden" });
    }

    report.status = status;

    if (status === "resolved") {
      await Report.findByIdAndDelete(id);
      await User.findByIdAndUpdate(report.createdBy, {
        $pull: { postedReports: report._id }
      });
      return res.json({ message: "Report resolved and deleted" });
    }

    await report.save();
    res.json({ message: "Status updated", report });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
});
router.delete("/:id", auth, async (req, res) => {
  try {
    const { id } = req.params;
    const report = await Report.findById(id);
    if (!report) return res.status(404).json({ message: "Report not found" });

    const isAuthorized =
      req.user.role === "admin" ||
      (report.assignedTo && report.assignedTo.toString() === req.user.id);

    if (!isAuthorized) {
      return res.status(403).json({ message: "Forbidden" });
    }

    await Report.findByIdAndDelete(id);
    await User.findByIdAndUpdate(report.createdBy, {
      $pull: { postedReports: report._id }
    });

    res.json({ message: "Report deleted" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
});
router.get("/near", async (req, res) => {
  try {
    const { lat, lng, max } = req.query;
    if (!lat || !lng) {
      return res.status(400).json({ reports: [], error: "lat and lng are required" });
    }

    const latitude = parseFloat(lat);
    const longitude = parseFloat(lng);

    if (longitude < -180 || longitude > 180 || latitude < -90 || latitude > 90) {
      return res.status(400).json({ reports: [], error: "Invalid coordinates" });
    }

    const maxDistance = parseInt(max) || 5000;

    const reports = await Report.find({
      location: {
        $near: {
          $geometry: { type: "Point", coordinates: [longitude, latitude] },
          $maxDistance: maxDistance,
        },
      },
    })
      .populate("createdBy", "name email")
      .lean();

    res.json({ reports });
  } catch (err) {
    console.error("/near error:", err);
    res.status(500).json({ reports: [], error: "Server error" });
  }
});

router.get("/bbox", async (req, res) => {
  try {
    const { bbox } = req.query;
    if (!bbox) return res.status(400).json({ message: "bbox required" });

    const parts = bbox.split(",").map(Number);
    const [minLng, minLat, maxLng, maxLat] = parts;

    const reports = await Report.find({
      location: {
        $geoWithin: { $box: [[minLng, minLat], [maxLng, maxLat]] }
      }
    });

    res.json({ reports });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
});
router.post("/:id/like", auth, async (req, res) => {
  try {
    const { id } = req.params;

    const report = await Report.findById(id);
    if (!report) {
      return res.status(404).json({ message: "Report not found" });
    }
    report.likes = (report.likes || 0) + 1;

    await report.save();
    res.json({ message: "Report liked!", likes: report.likes });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
});
router.get("/staff/:category/:id", auth, async (req, res) => {
  try {
    const { category, id } = req.params;
    const validCategories = ["roads", "sanitation", "social goods", "current"];
    if (!validCategories.includes(category)) {
      return res.status(400).json({ message: "Invalid category" });
    }
    const report = await Report.findById(id);
    if (!report) {
      return res.status(404).json({ message: "Report not found" });
    }
    const coords = report.location.coordinates
    const staff = await User.find({
      role: "staff",
      department: category,
      location: {
        $near: {
          $geometry: {
            type: "Point",
            coordinates: coords
          },
          $maxDistance: 5000
        }
      }
    });

    res.json({ staff });
  } catch (err) {
    console.error("Error fetching staff:", err);
    res.status(500).json({ message: "Server error", error: err.message });
  }
});
router.post("/assign", auth, async (req, res) => {
  try {
    console.log("Assign route accessed");
    const { reportId, staffId } = req.body;
    if (req.user.role !== "admin") {
      return res.status(403).json({ message: "Only admin can assign reports" });
    }
    const report = await Report.findById(reportId);
    const staff = await User.findById(staffId);
    if (!report) return res.status(404).json({ message: "Report not found" });
    if (!staff) return res.status(404).json({ message: "Staff not found" });
    if (staff.role !== "staff")
      return res.status(400).json({ message: "User is not a staff member" });
    report.assignedTo = staff._id;
    report.status = "assigned";
    await report.save();

    res.status(200).json({
      message: "Report successfully assigned to staff",
      report
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error", error: error.message });
  }
});

router.get("/:id",auth,async (req,res) => {
  const { id } = req.params;
  const report = await Report.findById(id);
   if (!report) return res.status(404).json({ message: "Report not found" });
  res.send(report);
  
 
})


export default router;
