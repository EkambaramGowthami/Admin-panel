import mongoose from "mongoose";
const { Schema } = mongoose;

const UserSchema = new Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true, lowercase: true },
  password: { type: String, required: true },
  role: {
    type: String,
    enum: ["citizen", "staff", "admin"],
    default: "citizen"
  },
  department: {
    type: String,
    enum: ["sanitation", "roads", "social goods", "current", null],
    default: null
  },
  location: {
    type: {
      type: String,
      enum: ["Point"],
      default: "Point"
    },
    coordinates: {
      type: [Number],
      required: true
    }
  },
  createdAt: { type: Date, default: Date.now },
  postedReports: [{ type: Schema.Types.ObjectId, ref: "Report" }]
});
UserSchema.index({ location: "2dsphere" });

export default mongoose.model("User", UserSchema);
