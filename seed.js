const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '..', '.env') });
const bcrypt = require('bcryptjs');
const connectDB = require('../config/db');
const { disconnectDB } = connectDB;
const User = require('../models/User');
const Doctor = require('../models/Doctor');
const Appointment = require('../models/Appointment');
const Notification = require('../models/Notification');

const week = (days, start, end) => days.map((day) => ({ day, start, end }));

const doctors = [
  { name: 'Anil Sharma', email: 'anil@sanjeevani.in', phone: '9810000001', specialization: 'Cardiology', qualification: 'MBBS, MD, DM (Cardiology)', experience: 18, fee: 800, about: 'Senior interventional cardiologist focused on preventive heart care.', availability: week(['Mon', 'Wed', 'Fri'], '10:00', '14:00') },
  { name: 'Priya Verma', email: 'priya@sanjeevani.in', phone: '9810000002', specialization: 'Gynaecology', qualification: 'MBBS, MS (OBG)', experience: 12, fee: 600, about: 'Womens health, pregnancy care and fertility consultation.', availability: week(['Tue', 'Thu', 'Sat'], '11:00', '15:00') },
  { name: 'Rakesh Gupta', email: 'rakesh@sanjeevani.in', phone: '9810000003', specialization: 'Orthopaedics', qualification: 'MBBS, MS (Ortho)', experience: 15, fee: 700, about: 'Joint replacement, sports injuries and fracture care.', availability: week(['Mon', 'Tue', 'Thu'], '09:00', '13:00') },
  { name: 'Neha Singh', email: 'neha@sanjeevani.in', phone: '9810000004', specialization: 'Paediatrics', qualification: 'MBBS, MD (Paediatrics)', experience: 9, fee: 500, about: 'Child health, vaccinations and growth monitoring.', availability: week(['Mon', 'Wed', 'Fri', 'Sat'], '16:00', '19:00') },
  { name: 'Vikram Joshi', email: 'vikram@sanjeevani.in', phone: '9810000005', specialization: 'Dermatology', qualification: 'MBBS, MD (Dermatology)', experience: 10, fee: 550, about: 'Skin, hair and cosmetic dermatology.', availability: week(['Tue', 'Thu', 'Fri'], '12:00', '16:00') },
  { name: 'Sunita Rao', email: 'sunita@sanjeevani.in', phone: '9810000006', specialization: 'General Physician', qualification: 'MBBS, MD (Medicine)', experience: 20, fee: 400, about: 'Fever, diabetes, BP and everyday health concerns.', availability: week(['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'], '09:00', '12:00') }
];

async function seedDatabase({ reset = false } = {}) {
  if (!reset && (await User.countDocuments()) > 0) return false;

  if (reset) {
    await Promise.all([User.deleteMany({}), Doctor.deleteMany({}), Appointment.deleteMany({}), Notification.deleteMany({})]);
  }

  await User.create({ name: 'Admin', email: 'admin@sanjeevani.in', phone: '9999999999', role: 'admin', phoneVerified: true, password: await bcrypt.hash('Admin@123', 10) });
  await User.create({ name: 'Demo Patient', email: 'patient@sanjeevani.in', phone: '9876543210', role: 'patient', age: 28, gender: 'Male', bloodGroup: 'B+', phoneVerified: true, password: await bcrypt.hash('Patient@123', 10) });

  for (const d of doctors) {
    const { specialization, qualification, experience, fee, about, availability, ...u } = d;
    const user = await User.create({ ...u, role: 'doctor', phoneVerified: true, password: await bcrypt.hash('Doctor@123', 10) });
    await Doctor.create({ user: user._id, specialization, qualification, experience, fee, about, availability, languages: ['Hindi', 'English'] });
  }

  console.log('Seed complete.');
  console.log('Admin   : admin@sanjeevani.in   / Admin@123');
  console.log('Patient : patient@sanjeevani.in / Patient@123');
  console.log('Doctor  : anil@sanjeevani.in    / Doctor@123');
  return true;
}

if (require.main === module) {
  (async () => {
    await connectDB();
    await seedDatabase({ reset: true });
    await disconnectDB();
  })();
}

module.exports = { seedDatabase };
