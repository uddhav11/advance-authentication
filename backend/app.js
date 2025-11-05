// require('dotenv').config();
// const express = require('express');
// const helmet = require('helmet');
// const cors = require('cors');
// const mongoSanitize = require('express-mongo-sanitize');
// const hpp = require('hpp');
// const xss = require('xss'); 
// const { createGeneralLimiter } = require('./middleware/rateLimiter');

// const authRoutes = require('./routes/auth');
// const userRoutes = require('./routes/users');

// const app = express();
// const PORT = process.env.PORT || 4000;

// // Security middleware
// app.use(helmet());
// app.use(cors({
//   origin: process.env.FRONTEND_URL || 'http://localhost:3000',
//   credentials: true
// }));
// app.use(mongoSanitize());
// app.use(hpp());

// app.use((req, res, next) => {
//   if (req.body) {
//     for (let key in req.body) {
//       if (typeof req.body[key] === 'string') {
//         req.body[key] = xss(req.body[key]);
//       }
//     }
//   }
//   if (req.query) {
//     for (let key in req.query) {
//       if (typeof req.query[key] === 'string') {
//         req.query[key] = xss(req.query[key]);
//       }
//     }
//   }
//   if (req.params) {
//     for (let key in req.params) {
//       if (typeof req.params[key] === 'string') {
//         req.params[key] = xss(req.params[key]);
//       }
//     }
//   }
//   next();
// });

// // Rate limiting
// app.use(createGeneralLimiter);

// // Body parsing middleware
// app.use(express.json({ limit: '10kb' }));
// app.use(express.urlencoded({ extended: true, limit: '10kb' }));

// // Routes
// app.use('/api/auth', authRoutes);
// app.use('/api/users', userRoutes);

// // Health check
// app.get('/health', (req, res) => {
//   res.status(200).json({ status: 'OK', timestamp: new Date().toISOString() });
// });

// // Error handling middleware
// app.use((err, req, res, next) => {
//   console.error(err.stack);
//   res.status(500).json({ error: 'Something went wrong!' });
// });

// // 404 handler
// app.use('*', (req, res) => {
//   res.status(404).json({ error: 'Route not found' });
// });

// app.listen(PORT, () => {
//   console.log(`Server running on port ${PORT}`);
// });

// module.exports = app;