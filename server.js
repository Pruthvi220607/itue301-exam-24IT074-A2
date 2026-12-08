require('dotenv').config();

const path = require('path');
const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
const apiRoutes = require('./routes');
const requestLogger = require('./middleware/requestLogger');
const notFound = require('./middleware/notFound');
const errorHandler = require('./middleware/errorHandler');
require('./listeners/reminderListener');

const app = express();
const port = Number(process.env.PORT) || 5000;

if (!process.env.MONGO_URI) {
  throw new Error('MONGO_URI is required. Copy .env.example to .env and configure it.');
}
if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32) {
  throw new Error('JWT_SECRET is required and must be at least 32 characters long.');
}

app.use(cors());
app.use(express.json({ limit: '20kb' }));
app.use(requestLogger);
app.use('/api/v1', apiRoutes);
app.use(express.static(path.join(__dirname, 'client', 'dist')));
app.get('*', (req, res, next) => {
  if (req.path.startsWith('/api/')) return next();
  return res.sendFile(path.join(__dirname, 'client', 'dist', 'index.html'), (error) => {
    if (error) next();
  });
});
app.use(notFound);
app.use(errorHandler);

async function start() {
  await mongoose.connect(process.env.MONGO_URI);
  app.listen(port, () => {
    console.log(`MediSlot API listening on http://localhost:${port}`);
  });
}

if (require.main === module) {
  start().catch((error) => {
    console.error('Unable to start MediSlot:', error.message);
    process.exitCode = 1;
  });
}

module.exports = { app, start };
