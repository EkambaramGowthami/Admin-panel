import express from "express";
import mongoose from "mongoose";
import dotenv from "dotenv";
import cors from "cors";
import authRoutes from "./routes/auth.js";
import reportRoutes from "./routes/reports.js";
import path from "path";
import { fileURLToPath } from "url";
dotenv.config();
const app = express();
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
app.use("/uploads", express.static(path.join(__dirname, "uploads")));
app.use("/api/auth", authRoutes);
app.use("/api/reports", reportRoutes);

const PORT = process.env.PORT || 5000;
mongoose.connect(process.env.MONGO_URL || "mongodb+srv://username:ZMtJx4JSx*dMa.c@cluster0.cas0l.mongodb.net/peekuthon").then(() => {
        console.log("MongoDB connected");
        app.listen(PORT, () => console.log(`Server listening on ${PORT}`));
    })
    .catch((err) => console.error(err));