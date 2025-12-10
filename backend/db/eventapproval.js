const mongoose = require("mongoose");

const eventSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true },
  eventName: { type: String, required: true },
  status: { type: String, enum: ["Pending", "Approved", "Rejected"], default: "Pending" },
  eventDetails: { type: String, default: "" },
  createdAt: { type: Date, default: Date.now },
  
});

const EventApproval = mongoose.model("EventApproval", eventSchema);
module.exports = EventApproval;
