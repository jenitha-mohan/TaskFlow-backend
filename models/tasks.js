const mongoose = require("mongoose");

const taskSchema = new mongoose.Schema(
  {
    title: { 
      type: String, required: true 
    },
    comment:{
       type:String
    },
    priority: {
      type: String,
      enum: ["Low", "Medium", "High"],
      default: "Medium",
    },
    status: {
      type: String,
      enum: ["Pending", "Completed"],
      default: "Pending",
    },
    assignedTo: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "users",
      default:null,
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "users",
      required: true,
    },

  },
  { timestamps: true }
);

module.exports = mongoose.model("tasks", taskSchema);

