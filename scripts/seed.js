require('dotenv').config();
const mongoose = require('mongoose');
const { Doctor } = require('../models');

const doctors = [
  { name: 'Dr. Asha Mehta', specialization: 'General Medicine', consultationFee: 500, isAvailable: true },
  { name: 'Dr. Rohan Shah', specialization: 'Cardiology', consultationFee: 800, isAvailable: true },
  { name: 'Dr. Mira Patel', specialization: 'Dermatology', consultationFee: 650, isAvailable: false }
];

async function seed() {
  if (!process.env.MONGO_URI) throw new Error('MONGO_URI is required in .env.');
  await mongoose.connect(process.env.MONGO_URI);
  for (const doctor of doctors) {
    await Doctor.updateOne({ name: doctor.name }, { $set: doctor }, { upsert: true, runValidators: true });
  }
  console.log(`Seeded ${doctors.length} doctors (safe to run again).`);
}

seed()
  .catch((error) => {
    console.error('Doctor seed failed:', error.message);
    process.exitCode = 1;
  })
  .finally(async () => {
    if (mongoose.connection.readyState) await mongoose.disconnect();
  });
