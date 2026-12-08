const express = require('express');
const mongoose = require('mongoose');
const { Appointment, Doctor } = require('../models');
const authGuard = require('../middleware/authGuard');
const authorize = require('../middleware/authorize');
const validateAppointment = require('../middleware/validateAppointment');
const appointmentEvents = require('../events/appointmentEvents');
const { calculateFee, nextStatus } = require('../utils/appointmentRules');

const router = express.Router();

router.post('/', authGuard, authorize('patient'), validateAppointment, async (req, res, next) => {
  try {
    const { doctorId, date, timeSlot, visitType } = req.appointmentInput;
    const doctor = await Doctor.findById(doctorId);
    if (!doctor || !doctor.isAvailable) {
      return res.status(400).json({ success: false, message: 'Doctor does not exist or is unavailable.' });
    }
    const clash = await Appointment.findOne({
      doctorId, date, timeSlot, status: { $ne: 'cancelled' }
    }).select('_id');
    if (clash) {
      return res.status(409).json({ success: false, message: 'This doctor and time slot are already booked.' });
    }

    const appointmentNo = `MS${Date.now()}${Math.floor(1000 + Math.random() * 9000)}`;
    const appointment = await Appointment.create({
      appointmentNo,
      patientId: req.user.id,
      doctorId,
      date,
      timeSlot,
      visitType,
      fee: calculateFee(doctor.consultationFee, visitType),
      status: 'booked'
    });
    appointmentEvents.emit('appointment-booked', {
      appointmentNo,
      doctorName: doctor.name,
      date: date.toISOString().slice(0, 10),
      timeSlot
    });
    return res.status(201).json({ success: true, appointment });
  } catch (error) {
    return next(error);
  }
});

router.get('/my', authGuard, authorize('patient'), async (req, res, next) => {
  try {
    const appointments = await Appointment.find({ patientId: req.user.id })
      .populate('doctorId', 'name specialization')
      .sort({ date: -1, createdAt: -1 });
    return res.json({ success: true, appointments });
  } catch (error) {
    return next(error);
  }
});

router.patch('/:id/cancel', authGuard, async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ success: false, message: 'Invalid appointment ID.' });
    }
    const appointment = await Appointment.findById(req.params.id);
    if (!appointment) return res.status(404).json({ success: false, message: 'Appointment not found.' });
    if (appointment.patientId.toString() !== req.user.id) {
      return res.status(403).json({ success: false, message: 'You can only cancel your own appointment.' });
    }
    if (appointment.status !== 'booked') {
      return res.status(400).json({ success: false, message: 'Only booked appointments can be cancelled.' });
    }
    appointment.status = 'cancelled';
    await appointment.save();
    await appointment.populate('doctorId', 'name specialization');
    return res.json({ success: true, appointment });
  } catch (error) {
    return next(error);
  }
});

router.patch('/:id/status', authGuard, authorize('doctor'), async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ success: false, message: 'Invalid appointment ID.' });
    }
    const appointment = await Appointment.findById(req.params.id);
    if (!appointment) return res.status(404).json({ success: false, message: 'Appointment not found.' });
    const status = nextStatus(appointment.status);
    if (!status) {
      return res.status(400).json({ success: false, message: 'Appointment cannot move to another status.' });
    }
    appointment.status = status;
    await appointment.save();
    return res.json({ success: true, appointment });
  } catch (error) {
    return next(error);
  }
});

module.exports = router;
