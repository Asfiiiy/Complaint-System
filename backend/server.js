require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const path = require('path');
const http = require('http');
const { Server } = require('socket.io');

// Configs & Utils
const errorHandler = require('./middlewares/errorHandler');
const startSLAMonitor = require('./jobs/slaMonitor');

// Routes
const authRoutes = require('./routes/authRoutes');
const staffRoutes = require('./routes/staffRoutes');
const complaintRoutes = require('./routes/complaintRoutes');
const reportRoutes = require('./routes/reportRoutes');

// ─── CORS Configuration ───────────────────────────
const allowedOrigins = process.env.FRONTEND_URL
  ? process.env.FRONTEND_URL.split(',').map(o => o.trim())
  : ['*'];

const corsOptions = {
  origin: allowedOrigins.includes('*') ? '*' : allowedOrigins,
  methods: ['GET', 'POST', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
  credentials: true,
  maxAge: 86400 // Cache preflight for 24 hours
};

const app = express();
const server = http.createServer(app);
const io = new Server(server, { cors: corsOptions });

// ─── Security Middleware ──────────────────────────
app.use(helmet({
  crossOriginResourcePolicy: { policy: 'cross-origin' }, // Allow uploads to be served cross-origin
  contentSecurityPolicy: false // Disable CSP for now (frontend served separately)
}));
app.use(cors(corsOptions));
app.use(express.json({ limit: '5mb' }));

// Expose io object in request for routes
app.use((req, res, next) => {
  req.io = io;
  next();
});

// Static files for Uploads
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Socket.io connection logging
io.on('connection', (socket) => {
  console.log('User Connected:', socket.id);
  socket.on('disconnect', () => {
    console.log('User Disconnected:', socket.id);
  });
});

// Start Background Jobs
startSLAMonitor(io);

// Mount Routes
app.use('/api/admin', authRoutes); // mounts login at /api/admin/login
app.use('/api', staffRoutes); // mounts /staff and /staff-ratings at /api/...
app.use('/api/complaints', complaintRoutes); // mounts / at /api/complaints/...
app.use('/api/reports', reportRoutes); // mounts /statistics, /export at /api/reports/...

// Global Error Handler
app.use(errorHandler);

// Start Server
const PORT = process.env.PORT || 5005;
const HOST = '0.0.0.0';

server.listen(PORT, HOST, () => {
  console.log(`🚀 ILC Professional Backend running at http://${HOST}:${PORT}`);
});
