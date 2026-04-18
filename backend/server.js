const http = require('http');
const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const { connectDB } = require('./config/db');
const authRoutes = require('./routes/authRoutes');
const examRoutes = require('./routes/examRoutes');
const resourceRoutes = require('./routes/resourceRoutes');
const cheatDetectionRoutes = require('./routes/cheatDetectionRoutes');
const { errorHandler } = require('./middleware/errorHandler');
const { setupExamSocket } = require('./sockets/examSocket');
const { requestLogger } = require('./utils/logger');

dotenv.config();

const app = express();
const server = http.createServer(app);

app.use(cors({ origin: true, credentials: true }));
app.use(express.json());
app.use(requestLogger);

app.use('/api/auth', authRoutes);
app.use('/api/exams', examRoutes);
app.use('/api/resources', resourceRoutes);
app.use('/api/cheat-detection', cheatDetectionRoutes);

app.use(errorHandler);

const PORT = process.env.PORT || 5000;

connectDB().then(() => {
  const io = setupExamSocket(server);
  server.listen(PORT, () => {
    console.log(`Backend server running on port ${PORT}`);
  });
}).catch((error) => {
  console.error('Failed to start server:', error);
  process.exit(1);
});
