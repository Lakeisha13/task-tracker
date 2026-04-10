const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const bodyParser = require('body-parser');
const path = require('path');
const taskRoutes = require('./routes/tasks');

const app = express();
const PORT = process.env.PORT || 5000;
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://admin:admin123@ac-v9kslry-shard-00-00.wbuip0w.mongodb.net:27017,ac-v9kslry-shard-00-01.wbuip0w.mongodb.net:27017,ac-v9kslry-shard-00-02.wbuip0w.mongodb.net:27017/?ssl=true&replicaSet=atlas-oqvg6r-shard-0&authSource=admin&appName=Cluster0';

// Middleware
app.use(cors());
app.use(bodyParser.json());

// Serve static files from frontend
app.use(express.static(path.join(__dirname, '../frontend')));

// Routes
app.use('/api/tasks', taskRoutes);

// Connect to MongoDB
mongoose.connect(MONGODB_URI, {
  useNewUrlParser: true,
  useUnifiedTopology: true
}).then(() => {
  console.log('Connected to MongoDB');
}).catch((error) => {
  console.error('MongoDB connection error:', error);
});

// Start server
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});