require('dotenv').config();
const readline = require('readline/promises');
const { stdin: input, stdout: output } = require('process');
const bcrypt = require('bcryptjs');
const mongoose = require('mongoose');
const { User, Doctor } = require('../models');

async function run() {
  if (!process.env.MONGO_URI) throw new Error('MONGO_URI is required in .env.');
  const prompt = readline.createInterface({ input, output });
  try {
    const name = (await prompt.question('Doctor name: ')).trim();
    const email = (await prompt.question('Login email: ')).trim().toLowerCase();
    const phone = (await prompt.question('10-digit phone: ')).trim();
    const specialization = (await prompt.question('Specialization: ')).trim();
    const fee = Number(await prompt.question('Consultation fee (100-5000): '));
    const password = await prompt.question('Password (minimum 8 characters): ');

    await mongoose.connect(process.env.MONGO_URI);
    const user = await User.create({
      name, email, phone, password: await bcrypt.hash(password, 12), role: 'doctor'
    });
    try {
      await Doctor.create({ name, specialization, consultationFee: fee, isAvailable: true, userId: user._id });
    } catch (error) {
      await User.deleteOne({ _id: user._id });
      throw error;
    }
    console.log(`Created doctor login ${email}. Use the same email and password on the MediSlot sign-in page.`);
  } finally {
    prompt.close();
    if (mongoose.connection.readyState) await mongoose.disconnect();
  }
}

run().catch((error) => {
  console.error('Doctor creation failed:', error.message);
  process.exitCode = 1;
});
