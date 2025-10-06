import Report from "../models/Report.js";
import User from "../models/User.js";
import notifyNearbyStaff from "../utils/notifyNearbyStaff.js";

exports.addReport = async (req, res) => {
  try {
    const { title, description, category, location, createdBy } = req.body;
    const report = new Report({ title, description, category, location, createdBy });
    await report.save();
    await User.findByIdAndUpdate(createdBy, { $push: { postedReports: report._id } });
    await notifyNearbyStaff(report);
    res.status(201).json({ message: "Report added", report });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.deleteReport = async (req, res) => {
  try {
    const { reportId } = req.body;
    await Report.findByIdAndDelete(reportId);
    res.status(200).json({ message: "Report deleted" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
