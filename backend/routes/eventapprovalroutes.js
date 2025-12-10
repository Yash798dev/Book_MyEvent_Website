const express = require("express");
const Eventapproval = require("../db/eventapproval");  
const addEvent = require("../db/addevent");           
const router = express.Router();
const multer = require("multer");
const nodemailer=require('nodemailer');
const User=require("../db/users")
const {authMiddleware}=require("../middleware/auth-middleware");
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, "uploads/"); 
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + "-" + file.originalname);
  }
});

const upload = multer({ storage: storage });

router.post("/request-event", async (req, res) => {
  try {
    const { name, email, eventName } = req.body;
    
    const existingEvent = await Eventapproval.findOne({ email, eventName });
    if (existingEvent) {
      return res.status(400).json({ message: "Request already sent!" });
    }

    const newEvent = new Eventapproval({ name, email, eventName });
    await newEvent.save();
    
    res.json({ message: "Event request sent successfully!" });
  } catch (error) {
    console.error("Error requesting event:", error);
    res.status(500).json({ message: "Internal Server Error", error: error.message });
  }
});

router.post("/update-event-status", async (req, res) => {
  try {
    const { id, status } = req.body;
    
    const updatedEvent = await Eventapproval.findByIdAndUpdate(id, { status }, { new: true });
    if (!updatedEvent) {
      return res.status(404).json({ message: "Event not found!" });
    }
    
    res.json({ message: "Event status updated!", event: updatedEvent });
  } catch (error) {
    console.error("Error updating event status:", error);
    res.status(500).json({ message: "Internal Server Error", error: error.message });
  }
});


router.post("/add-event", upload.single("image"), async (req, res) => {
  try {
    console.log("Request Body:", req.body);

    const { email, eventTitle, description, ticketPrice, location, totalSeats, eventDate, category } = req.body;
    
    const approvedEvent = await Eventapproval.findOne({ email, status: "Approved" });
    if (!approvedEvent) {
      return res.status(400).json({ message: "Event not approved yet!" });
    }

    const newEvent = new addEvent({
      eventTitle,
      image: req.file ? req.file.path : null, 
      description,
      ticketPrice,
      location,
      totalSeats,
      eventDate,
      category
    });

    await newEvent.save();
    res.status(201).json({ message: "Event added successfully!", event: newEvent });

  } catch (error) {
    console.error("Error in adding event:", error);
    res.status(500).json({ message: "Internal Server Error", error: error.message });
  }
});


router.get("/all-events", async (req, res) => {
  try {
    const events = await addEvent.find(); 
    res.json(events);
  } catch (error) {
    console.error("Error fetching events:", error);
    res.status(500).json({ message: "Server error" });
  }
});

router.get('/check-approval-status', async (req, res) => {
    try {
        const { email, eventName } = req.query;

        if (!email || !eventName) {
            return res.status(400).json({ message: "Email and Event Name are required." });
        }

        const eventRequest = await Eventapproval.findOne({ email: email.trim(), eventName: eventName.trim() });

        if (!eventRequest) {
            return res.status(404).json({ message: "Event request not found." });
        }

        res.status(200).json({ status: eventRequest.status }); 
        
    } catch (error) {
        console.error("Error checking event approval status:", error);
        res.status(500).json({ message: "Internal Server Error" });
    }
});




router.get('/event-approvals', async (req, res) => {
  try {
    const events = await Eventapproval.find();
    res.json(events);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

const transporter = nodemailer.createTransport({
  service: 'gmail', 
  auth: {
    user:'yashwanth9182444@gmail.com',
    pass:'wolc bgvg emqr rxns'
  }
});

router.put('/event-approvals/:id', async (req, res) => {
  try {
    const { status } = req.body;

    if (!['Approved', 'Rejected'].includes(status)) {
      return res.status(400).json({ message: 'Invalid status' });
    }
    const event = await Eventapproval.findById(req.params.id); 
    if (!event) {
      return res.status(404).json({ message: 'Event not found' });
    }
    event.status = status;
    await event.save();
    const link=`http://localhost:4200/add-event`;
    const mailOptions = {
      from: 'yashwanth9182444@gmail.com',
      to: event.email,
      subject: `Your Event Has Been ${status}`,
      html: `
  <!DOCTYPE html>
  <html lang="en">
    <head>
      <meta charset="UTF-8" />
      <meta name="viewport" content="width=device-width, initial-scale=1.0" />
      <link href="https://fonts.googleapis.com/css2?family=Montserrat:wght@400;600&family=Roboto&display=swap" rel="stylesheet">
    </head>
    <body style="margin:0; padding:0; font-family: 'Montserrat', sans-serif; background-color:#f6f9fc;">
      <div style="max-width:600px; margin:40px auto; background:#fff; border-radius:10px; box-shadow:0 4px 20px rgba(0,0,0,0.1); overflow:hidden;">
        
        <div style="background-color:#2d2dff; color:#fff; padding:20px 30px;">
          <h2 style="margin:0;">Event Status Notification</h2>
        </div>

        <div style="padding:30px;">
          <h3 style="font-weight:600; color:#333;">Hello ${event.name},</h3>
          <p style="font-size:16px; color:#555; margin-bottom:20px;">
            Your event "<strong style="color:#2d2dff;">${event.eventName}</strong>" has been 
            <strong style="color:${status === 'Approved' ? '#28a745' : '#dc3545'};">${status}</strong> by the admin.
          </p>
          ${
            status === 'Approved'
              ? `<p style="font-size:16px; color:#444;">You can now proceed to fill in the full event details.</p>
                `
              : `<p style="font-size:16px; color:#444;">Please check your event details and try again. If you need help, feel free to reach out to us.</p>`
          }

          <p style="margin-top:40px; color:#888; font-size:14px;">Thanks & Regards,</p>
          <p style="margin-top:5px; font-weight:600; color:#2d2dff;">Event Management Team</p>
        </div>

        <div style="background-color:#f0f0f0; padding:20px; text-align:center; font-size:13px; color:#888;">
          © 2025 BookMyEvent. All Rights Reserved.
        </div>
      </div>
    </body>
  </html>
`

    };
    await transporter.sendMail(mailOptions);

    res.json({ message: `Event ${status} and email sent`, event });
  } catch (error) {
    console.error('Error approving event and sending email:', error);
    res.status(500).json({ message: error.message });
  }
});


router.get('/profile', authMiddleware, async (req, res) => {
  try {
    const userEmail = req.userEmail;
    const user = await User.findOne({ email: userEmail }).select('name email');
    if (!user) return res.status(404).json({ message: 'User not found' });
    const bookedEvents = await addEvent.find({ 'bookings.email': userEmail }).select('eventTitle bookings eventDate location');
    const bookings = bookedEvents.map(event => {
      const userBooking = event.bookings.find(b => b.email === userEmail);
      return {
        eventTitle: event.eventTitle,
        eventDate: event.eventDate,
        location: event.location,
        seats: userBooking?.seats || []
      };
    });
    const eventRequests = await Eventapproval.find({ email: userEmail }).select('eventName status createdAt');

    res.json({
      name: user.name,
      email: user.email,
      bookings,
      eventRequests
    });
  } catch (err) {
    console.error('Error in /profile:', err);
    res.status(500).json({ message: 'Server error' });
  }
});


module.exports = router;
