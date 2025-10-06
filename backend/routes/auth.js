import express from "express";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import User from "../models/User.js";
import dotenv from "dotenv";
dotenv.config();
const router = express.Router();
router.post("/signup", async (req, res) => {
    try {
      const { name, email, password, role, department, address, latitude, longitude } = req.body;
  
      if (!latitude || !longitude) {
        return res.status(400).json({ message: "Latitude and longitude required" });
      }
  
      const existing = await User.findOne({ email });
      if (existing) return res.status(400).json({ message: "User already exists" });
  
      const hashed = await bcrypt.hash(password, 10);
  
      const user = new User({
        name,
        email,
        password: hashed,
        role,
        department: role === "staff" ? department : null,
        location: {
          type: "Point",
          coordinates: [longitude, latitude] 
        }
      });
  
      await user.save();
  
      const token = jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET, {
        expiresIn: "7d"
      });
  
      res.status(201).json({ token, user });
    } catch (err) {
      console.error(err);
      res.status(500).json({ message: "Signup failed" });
    }
  });
  
router.post("/signin", async (req, res) => {
    try {
        const { email, password } = req.body;
        const user = await User.findOne({ email });
        if (!user) return res.status(400).json({ message: "Invalidcredentials" });
        const ok = await bcrypt.compare(password, user.password);
        if (!ok) return res.status(400).json({ message: "Invalid credentials" });
        const token = jwt.sign({
            id: user._id, email: user.email, role:
                user.role
        }, process.env.JWT_SECRET, { expiresIn: "7d" });
        res.json({
            token, user: {
                id: user._id, name: user.name, email:
                    user.email, role: user.role, department: user.department
            }
        });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: "Server error" });
    }
    
});
export default router;