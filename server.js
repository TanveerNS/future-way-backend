// server.js
require('dotenv').config();
const express = require('express');
const path = require('path');
const morgan = require('morgan');
const cors = require('cors');
const { logger } = require('./utils/logger');

const connectDB = require('./config/db');

const authRoutes = require('./routes/auth');
const userRoutes = require('./routes/users');
const adminUsersRoutes = require('./routes/adminUsers');
const adminAssessmentRoutes = require("./routes/adminAssessments");
const adminQuestionRoutes = require("./routes/questionRoutes");
const traitRoutes = require('./routes/traitRoutes');
const testRoutes = require('./routes/testRoutes');
const careerRoutes = require('./routes/careerRoutes');
const reportRoutes = require('./routes/reportRoutes');

const app = express();

// configs
const PORT = process.env.PORT || 5000;
const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/mindler_clone';
const UPLOAD_DIR = process.env.UPLOAD_DIR || 'uploads';

// Connect DB
connectDB(MONGO_URI);

const stream = {
  write: (message) => logger.info(message.trim())
};

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cors());
app.use(morgan('dev'));
// app.use(morgan('combined', { stream })); 

// Serve uploaded files statically
// app.use('/uploads', express.static(path.join(__dirname, UPLOAD_DIR)));

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/admin/users', adminUsersRoutes);
app.use("/api/admin/assessments", adminAssessmentRoutes);
app.use("/api/admin/questions", adminQuestionRoutes);
app.use('/api/admin/traits', traitRoutes);
app.use('/api/admin/test', testRoutes);
app.use('/api/admin/careers', careerRoutes);
app.use('/api/admin/report', reportRoutes);


// Simple root
app.get('/', (req, res) => {
  res.send({ status: 'OK', message: 'Mindler-clone backend running' });
});

// error handler (simple)
app.use((err, req, res, next) => {
  console.error(err);
  res.status(err.status || 500).json({ error: err.message || 'Server error' });
});

app.listen(PORT, () => console.log(`Server listening on port ${PORT}`));
