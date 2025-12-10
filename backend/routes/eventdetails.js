const express = require('express');
const router = express.Router();
const Event = require('../db/addevent'); 
const QRCode = require('qrcode');
const nodemailer = require('nodemailer');
const PDFDocument = require('pdfkit');
const fs = require('fs');
const path = require("path");
const jwt = require("jsonwebtoken");
const {authMiddleware}=require("../middleware/auth-middleware");




router.get('/event/:id', async (req, res) => {
    try {
        const event = await Event.findById(req.params.id);
        if (!event) {
            return res.status(404).json({ message: 'Event not found' });
        }

        const totalSeats = event.totalSeats 
        const bookedSeats = event.bookedSeats || [];
        let seats = [];

        for (let i = 1; i <= totalSeats; i++) {
            seats.push({
                seatNumber: i,
                isBooked: bookedSeats.includes(i),
            });
        }
        res.json({ ...event._doc, seats });
    } catch (error) {
        console.error('Error fetching event details:', error);
        res.status(500).json({ message: 'Server error' });
    }
});


router.post("/bookseats", authMiddleware, async (req, res) => {
    try {
        console.log("Received booking request:", req.body);
        const { eventId, selectedSeats, paymentMethod } = req.body;
        const email = req.userEmail; 
        if (!eventId || !selectedSeats || !paymentMethod) {
            return res.status(400).json({ message: "Missing required fields" });
        }
        const event = await Event.findById(eventId);
        if (!event) {
            return res.status(404).json({ message: "Event not found" });
        }
        if (!Array.isArray(selectedSeats) || selectedSeats.length === 0) {
            return res.status(400).json({ message: "Invalid seat selection" });
        }
        const alreadyBooked = selectedSeats.some(seat => event.bookedSeats.includes(seat));
        if (alreadyBooked) {
            return res.status(400).json({ message: "Some selected seats are already booked" });
        }
        event.bookedSeats.push(...selectedSeats);
        event.availableSeats = event.totalSeats - event.bookedSeats.length;
        event.bookings.push({ email, seats: selectedSeats });
        if ((event.bookedSeats.length / event.totalSeats) * 100 >= 75) {
            event.isTrending = true;
        }
        await event.save();
        const qrData = `Event: ${event.eventTitle}, Seats: ${selectedSeats.join(", ")}, Location: ${event.location}`;
        const qrBuffer = await QRCode.toBuffer(qrData);
        const pdfPath = path.join(__dirname, `ticket_${Date.now()}.pdf`);
        const doc = new PDFDocument({ size: "A4", margin: 10 });
        const pdfStream = fs.createWriteStream(pdfPath);
        doc.pipe(pdfStream);

        const fontPath = path.join(__dirname, "../assets/NotoSans-Italic-VariableFont_wdth,wght.ttf");
        if (fs.existsSync(fontPath)) {
            doc.font(fontPath);
        } else {
            doc.font("Helvetica");
        }
        const bgImagePath = path.join(__dirname, "../assets/6113099.png");
        if (fs.existsSync(bgImagePath)) {
            doc.image(bgImagePath, 0, 0, { width: 600, height: 350 });
        }
        const logoPath = path.join(__dirname, "../assets/logowtproject.png");
        if (fs.existsSync(logoPath)) {
            doc.image(logoPath, 20, 27, { width: 200,height:200 });
        }

        doc.fontSize(28).fillColor("#FFFFFF").text("🎟 Event Ticket", 200, 30, { align: "center" });

        doc.fontSize(18).fillColor("#FFD700").text(`🎤 Event: ${event.eventTitle}`, 50, 90, { align: "center" });
        doc.fontSize(16).fillColor("#FFD700").text(`📍 Location: ${event.location}`, 50, 120, { align: "center" });
        doc.fontSize(16).fillColor("#FFD700").text(`📅 Date: ${new Date(event.eventDate).toDateString()}`, 50, 150, { align: "center" });
        doc.fontSize(16).fillColor("#FFD700").text(`💺 Seats: ${selectedSeats.join(", ")}`, 50, 180, { align: "center" });
        doc.fontSize(16).fillColor("#FFD700").text(`💳 Payment: ${paymentMethod}`, 50, 210, { align: "center" });
        doc.fontSize(16).fillColor("#E63946").text("📌 Scan this QR code at the event entrance:", 50, 240);
        doc.image(qrBuffer, 400, 235, { width: 100, height: 100 });
        doc.fontSize(12).fillColor("#FFFFFF").text("📞 Contact: bookmyevent@.com", 50, 290);
        doc.fontSize(12).text("🌐 Website: www.bookmyevent.com", 50, 310);

        doc.end();
        await new Promise((resolve) => pdfStream.on("finish", resolve));
        const transporter = nodemailer.createTransport({
            service: "gmail",
            auth: {
               user: "yashwanth9182444@gmail.com",
                pass: "wolc bgvg emqr rxns"
            }
        });
        const mailOptions = {
            from: "yashwanth9182444@gmail.com",
            to: email,
            subject: "🎫 Your Event Ticket - Booking Confirmed!",
            html: `
                <div style="font-family: Arial, sans-serif; background-color: #f4f4f4; padding: 20px;">
                    <div style="max-width: 600px; margin: auto; background: #fff; padding: 20px; border-radius: 10px; box-shadow: 0px 0px 10px #ddd;">
                        <h2 style="text-align: center; color: #1D3557;">🎟️ Booking Confirmed!</h2>
                        <p style="text-align: center;">Thank you for booking your event ticket.</p>
                        <hr>
                        <p><strong>🎤 Event:</strong> ${event.eventTitle}</p>
                        <p><strong>📍 Location:</strong> ${event.location}</p>
                        <p><strong>💺 Seats:</strong> ${selectedSeats.join(", ")}</p>
                        <p><strong>💳 Payment:</strong> ${paymentMethod}</p>
                        <hr>
                        <p>Scan this QR code at the event entrance:</p>
                        <img src="cid:qrcodeimage" alt="QR Code" style="display: block; margin: auto;" />
                        <br>
                        <div style="text-align: center;">
                            <a href="cid:ticketpdf" download="EventTicket.pdf" 
                               style="background: #E63946; color: white; padding: 10px 15px; text-decoration: none; border-radius: 5px;">📥 Download Your Ticket</a>
                        </div>
                        <p style="text-align: center; margin-top: 20px; font-size: 12px; color: #666;">Need help? Contact us at support@eventhub.com</p>
                    </div>
                </div>
            `,
            attachments: [
                {
                    filename: "qrcode.png",
                    content: qrBuffer,
                    cid: "qrcodeimage"
                },
                {
                    filename: "EventTicket.pdf",
                    path: pdfPath,
                    cid: "ticketpdf"
                }
            ]
        };
        console.log("Sending email...");
        await transporter.sendMail(mailOptions);
        console.log("Email sent successfully");
        fs.unlinkSync(pdfPath);
        res.json({ message: "Booking successful!", qrCode: qrBuffer });

    } catch (error) {
        console.error("Booking Error:", error);
        res.status(500).json({ message: "Server error", error: error.message });
    }
});



router.get("/events", async (req, res) => {
  try {
    let { search, date, priceRange } = req.query;
    let filter = {};
    if (search) {
      filter.$or = [
        { eventTitle: { $regex: search, $options: "i" } },
        { description: { $regex: search, $options: "i" } },
        { location: { $regex: search, $options: "i" } }
      ];
    }
    if (date) {
      const selectedDate = new Date(date);
      selectedDate.setHours(0, 0, 0, 0);
      const nextDay = new Date(selectedDate);
      nextDay.setDate(nextDay.getDate() + 1);
      filter.eventDate = {
        $gte: selectedDate,
        $lt: nextDay,
      };
    }
    if (priceRange !== undefined) {
      const maxPrice = parseInt(priceRange, 10);
      if (maxPrice === 0) {
        filter.ticketPrice = 0; 
      } else {
        filter.ticketPrice = {
          $gt: 0,
          $lte: maxPrice
        };
      }
    }
    const currentDate=new Date()
    filter.eventDate={$gte:currentDate}

    const events = (await Event.find(filter).sort({ date: 1 }));

    res.status(200).json(events);
  } catch (error) {
    console.error("Error fetching events:", error);
    res.status(500).json({ message: "Internal Server Error" });
  }
});

module.exports = router;
