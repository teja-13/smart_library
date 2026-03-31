const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
const dotenv = require('dotenv');
const cron = require('node-cron');
const connectDB = require('./config/db');

dotenv.config();
connectDB();

const app = express();

app.use(cors({ origin: '*', credentials: true }));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
if (process.env.NODE_ENV === 'development') app.use(morgan('dev'));

app.use('/api/auth',         require('./routes/auth'));
app.use('/api/books',        require('./routes/books'));
app.use('/api/students',     require('./routes/students'));
app.use('/api/librarians',   require('./routes/librarians'));
app.use('/api/admins',       require('./routes/admins'));
app.use('/api/fines',        require('./routes/fines'));
app.use('/api/reservations', require('./routes/reservations'));

app.get('/api/health', (req, res) => res.json({ status: 'ok', uptime: process.uptime() }));

app.use((req, res) => res.status(404).json({ message: `Route ${req.originalUrl} not found` }));

app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(err.status || 500).json({
    message: err.message || 'Internal Server Error',
  });
});

// Cron: calculate fines daily at midnight
cron.schedule('0 0 * * *', async () => {
  try {
    const { calculateDailyFines } = require('./utils/fineCalculator');
    await calculateDailyFines();
    console.log('[CRON] Daily fines calculated');
  } catch (err) {
    console.error('[CRON] Fine calculation failed:', err.message);
  }
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`\n🚀 LibraryOS running → http://localhost:${PORT}`);
  console.log(`📚 Run "npm run seed" to create default admin + librarian accounts\n`);
});
