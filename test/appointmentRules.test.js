const test = require('node:test');
const assert = require('node:assert/strict');
const mongoose = require('mongoose');
const { calculateFee, normalizeAppointmentDate, nextStatus, TIME_SLOTS } = require('../utils/appointmentRules');
const validateAppointment = require('../middleware/validateAppointment');

test('video pricing rounds to the nearest rupee and in-person uses the full fee', () => {
  assert.equal(calculateFee(500, 'video'), 400);
  assert.equal(calculateFee(501, 'video'), 401);
  assert.equal(calculateFee(500, 'in-person'), 500);
});

test('appointment dates normalize to UTC midnight and reject invalid dates', () => {
  assert.equal(normalizeAppointmentDate('not-a-date'), null);
  assert.equal(normalizeAppointmentDate('2026-03-04T15:45:00Z').toISOString(), '2026-03-04T00:00:00.000Z');
});

test('allowed time slots and appointment status transitions are ordered', () => {
  assert.deepEqual(TIME_SLOTS, ['09:00', '09:30', '10:00', '10:30', '11:00', '11:30', '12:00', '12:30']);
  assert.equal(nextStatus('booked'), 'checked-in');
  assert.equal(nextStatus('checked-in'), 'in-consultation');
  assert.equal(nextStatus('in-consultation'), 'completed');
  assert.equal(nextStatus('completed'), null);
  assert.equal(nextStatus('cancelled'), null);
});

test('appointment validation defaults an omitted visit type before continuing', () => {
  const req = {
    body: {
      doctorId: new mongoose.Types.ObjectId().toString(),
      date: new Date(Date.now() + 86400000).toISOString(),
      timeSlot: '09:00'
    }
  };
  let continued = false;
  validateAppointment(req, { status() { throw new Error('Unexpected validation response.'); } }, () => { continued = true; });
  assert.equal(continued, true);
  assert.equal(req.appointmentInput.visitType, 'in-person');
});

test('appointment validation rejects invalid fields before continuing', () => {
  const req = { body: { doctorId: 'not-an-id', date: 'invalid', timeSlot: '13:00', visitType: 'phone' } };
  let continued = false;
  const res = {
    statusCode: 0,
    status(code) { this.statusCode = code; return this; },
    json(body) { this.body = body; return this; }
  };
  validateAppointment(req, res, () => { continued = true; });
  assert.equal(res.statusCode, 400);
  assert.equal(res.body.errors.length, 4);
  assert.equal(continued, false);
});
