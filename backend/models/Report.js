import mongoose from "mongoose";
const { Schema } = mongoose;

const ReportSchema = new Schema({
  title: { type: String, required: true },
  description: { type: String },
  media: [{ type: String }],
  createdBy: { type: Schema.Types.ObjectId, ref: "User", required: false },
  status: {
    type: String,
    enum: ["assigned", "not assigned", "inprogress", "resolved"],
    default: "not assigned"
  },
  category: {
    type: String,
    enum: ["sanitation", "roads", "social goods", "current", "other"],
    default: "other"
  },
  assignedTo: { type: Schema.Types.ObjectId, ref: "User" },
  // likedBy: [{ type: Schema.Types.ObjectId, ref: "User" }],
  likes : { type:Number,default:0},
  location: {
    type: {
      type: String,
      enum: ["Point"],
      default: "Point"
    },
    coordinates: { type: [Number],required: true }
  },
  createdAt: { type: Date, default: Date.now }
});

ReportSchema.index({ location: "2dsphere" });

export default mongoose.model("Report", ReportSchema);

