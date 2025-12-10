const express = require("express");
const multer = require("multer");
const Event = require("../db/addevent");
const router = express.Router();

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, "uploads/"); 
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + "-" + file.originalname);
  }
});

const upload = multer({ storage: storage });

router.post("/add-event", upload.single("image"), async (req, res) => {
  try {
    const { userEmail, eventTitle, description, ticketPrice, location, totalSeats, eventDate, category } = req.body;

    if (!userEmail || !eventTitle || !description || !ticketPrice || !location || !totalSeats || !eventDate || !category) {
      return res.status(400).json({ error: "All fields except image are required." });
    }

    let imageUrl = req.file ? `/uploads/${req.file.filename}` : null;


    const newEvent = new Event({
      userEmail,
      eventTitle,
      image: imageUrl, 
      description,
      ticketPrice,
      location,
      totalSeats,
      eventDate,
      category,
      bookedSeats: 0,
      isTrending: false
    });

    await newEvent.save();
    res.status(201).json({ message: "Event added successfully!", event: newEvent });
  } catch (error) {
    console.error("Error in adding event:", error);
    res.status(500).json({ error: "Internal Server Error" });
  }
});






router.get("/trending-events", async (req, res) => {
    try {
      const currentDate=new Date();
      const trendingEvents = await Event.find({ isTrending: true,eventDate:{$gte:currentDate} });
      res.status(200).json(trendingEvents);
    } catch (error) {
      console.error("Error fetching trending events:", error);
      res.status(500).json({ error: "Internal Server Error" });
    }
  });

  /*
  router.get("/trending-events",async (req,res)=>{
    try{
      const threeDaysAgo = new Date();
      threeDaysAgo.setDate(threeDaysAgo.getDate()-3);
      const trendingEventss=await Event.find({
        createdAt:{$gte:threeDaysAgo},
        $expr:{
          $gte:[
            {
              $divide:['$bookedSeats','$totalSeats']
            },0.75
          ]
        }
      })
      res.status(200).json(trendingEventss)
    }
    catch(err){
      res.status(500).json({error:'Server Error'});

    }
  });
*/





router.get("/events-by-category", async (req, res) => {
    try {
        const { category } = req.query;
        if (!category) {
            return res.status(400).json({ error: "Category is required" });
        }
        const currentDate=new Date();
        
        const events = await Event.find({ category ,eventDate:{$gte:currentDate}});
        res.status(200).json(events);
    } catch (error) {
        console.error("Error fetching events by category:", error);
        res.status(500).json({ error: "Internal Server Error" });
    }
});






router.get("/upcoming-events", async (req, res) => {
    try {
        const today = new Date();
        const threeDaysLater = new Date();
        threeDaysLater.setDate(today.getDate() + 3);

        const upcomingEvents = await Event.find({
            eventDate: { $gte: today, $lte: threeDaysLater } 
        });

        res.status(200).json(upcomingEvents);
    } catch (error) {
        console.error("Error fetching upcoming events:", error);
        res.status(500).json({ error: "Internal Server Error" });
    }
});

module.exports = router;
