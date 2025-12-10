const mongoose = require("mongoose");

const eventSchema = new mongoose.Schema({
    userEmail: { type: String, required: true },  
    eventTitle: { type: String, required: true },
    image: { type: String, required: false },
    description: { type: String, required: true },
    ticketPrice: { type: Number, required: true },
    location: { type: String, required: true },
    totalSeats: { type: Number, required: true },
    eventDate: { type: Date, required: true },
    category: { type: String, required: true },
    bookedSeats: { type: [Number], default: [] },
    isTrending: { type: Boolean, default: false },
    availableSeats: { type: Number, default:0},
    createdAt: { type: Date, default: Date.now },
    bookings: [
      {
          email: String, 
          seats: [Number], 
      }
  ],
});

  eventSchema.set("toJSON", { virtuals: true });
  eventSchema.set("toObject", { virtuals: true });
eventSchema.pre('save', function (next) {
  if (this.isNew) {  
      this.availableSeats = this.totalSeats;
  }
  next();
});

module.exports = mongoose.model("addEvent", eventSchema);
