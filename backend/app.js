
process.env.NODE_TLS_REJECT_UNAUTHORIZED = '0';
require("dotenv").config();
const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
const bodyParser = require('body-parser');
const bcrypt = require('bcrypt');
const path = require('path');
const { v4: uuidv4 } = require('uuid');
const passport = require('passport');
const session = require('express-session');
// Models
const User = require('./db/users');
const Event = require('./db/eventapproval')
// Routes
const authRoutes = require('./routes/auth');
const eventapprovalRoutes=require('./routes/eventapprovalroutes')
const addeventRoutes=require('./routes/addeventroutes')
const eventDetailsfull=require("./routes/eventdetails")

// Middleware
const { verifyToken, isAdmin,authenticate } = require('./middleware/auth-middleware');


const app = express();
const port = 3000

// Middleware setup
app.use(cors({
    origin: 'http://localhost:4200',
    methods: 'GET, POST, PUT, DELETE,PATCH',
    allowedHeaders: 'Content-Type, Authorization',
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(bodyParser.json());

app.use(session({ secret: 'sessionsecret', resave: false, saveUninitialized: true }));
app.use(passport.initialize());
app.use(passport.session());


// Test routes
app.get('/', (req, res) => {
    res.send('Server Running');
});

app.get('/test-get', (req, res) => {
    console.log('GET /test-get route hit');
    res.send('GET route is working');
});

app.use("/uploads", express.static("uploads"));

// Route setup
app.use('/auth', authRoutes);
app.use('/eventapproval',eventapprovalRoutes)
app.use('/addevent',addeventRoutes)
app.use('/eventdetails',eventDetailsfull)

// Reset password API
app.post('/reset-password', async (req, res) => {
    const { email, newPassword } = req.body;
    console.log('Request body:', req.body);
    if (!email || !newPassword) {
        return res.status(400).json({ message: 'Email and new password are required.' });
    }
    try {
        const hashedPassword = await bcrypt.hash(newPassword, 10);
        const updatedUser = await User.findOneAndUpdate(
            { email },
            { password: hashedPassword },
            { new: true }
        );
        if (!updatedUser) {
            return res.status(404).json({ message: 'User not found.' });
        }
        res.status(200).json({ message: 'Password updated successfully.' });
    } catch (error) {
        console.error('Error details:', error);
        res.status(500).json({ message: 'An error occurred while updating the password.', error: error.message });
    }
});


async function connectDb() {
    try {
        await mongoose.connect('mongodb://127.0.0.1:27017', { dbName: 'WTProject' });
        console.log('MongoDB connected');
    } catch (err) {
        console.error(err);
    }
}
connectDb();

app.listen(port, () => {
    console.log(`Server running on port ${port}`);
});
