const express = require('express');
const NodeCache = require('node-cache');
const { Doctor } = require('../models');
const authGuard = require('../middleware/authGuard');
const authorize = require('../middleware/authorize');

const router = express.Router();
const doctorCache = new NodeCache({ stdTTL: 60, checkperiod: 15 });
const DOCTORS_CACHE_KEY = 'doctors:all';

router.get('/', async (req, res, next) => {
  try {
    const cached = doctorCache.get(DOCTORS_CACHE_KEY);
    if (cached) {
      res.set('X-Cache', 'HIT');
      return res.json({ success: true, doctors: cached });
    }
    const doctors = await Doctor.find().select('name specialization consultationFee isAvailable');
    doctorCache.set(DOCTORS_CACHE_KEY, doctors);
    res.set('X-Cache', 'MISS');
    return res.json({ success: true, doctors });
  } catch (error) {
    return next(error);
  }
});

router.patch('/:id', authGuard, authorize('doctor'), async (req, res, next) => {
  try {
    const { isAvailable } = req.body;
    if (typeof isAvailable !== 'boolean') {
      return res.status(400).json({ success: false, message: 'isAvailable must be a boolean.' });
    }
    const doctor = await Doctor.findByIdAndUpdate(
      req.params.id,
      { isAvailable },
      { new: true, runValidators: true }
    ).select('name specialization consultationFee isAvailable');
    if (!doctor) return res.status(404).json({ success: false, message: 'Doctor not found.' });
    doctorCache.del(DOCTORS_CACHE_KEY);
    return res.json({ success: true, doctor });
  } catch (error) {
    return next(error);
  }
});

module.exports = router;
