const mongoose = require('mongoose');
const { TIME_SLOTS, normalizeAppointmentDate } = require('../utils/appointmentRules');

module.exports = function validateAppointment(req, res, next) {
  const { doctorId, date, timeSlot } = req.body;
  const visitType = req.body.visitType === undefined ? 'in-person' : req.body.visitType;
  const normalizedDate = normalizeAppointmentDate(date);
  const today = normalizeAppointmentDate(new Date());
  const errors = [];

  if (!mongoose.isValidObjectId(doctorId)) errors.push('doctorId must be a valid ID.');
  if (!normalizedDate) errors.push('date must be a valid date.');
  else if (normalizedDate < today) errors.push('date cannot be in the past.');
  if (!TIME_SLOTS.includes(timeSlot)) errors.push('timeSlot is not available.');
  if (!['in-person', 'video'].includes(visitType)) errors.push('visitType must be in-person or video.');

  if (errors.length) {
    return res.status(400).json({ success: false, message: 'Invalid appointment details.', errors });
  }
  req.appointmentInput = { doctorId, date: normalizedDate, timeSlot, visitType };
  return next();
};
