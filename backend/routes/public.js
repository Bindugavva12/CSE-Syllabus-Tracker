const express = require('express');
const Year = require('../models/Year');
const Section = require('../models/Section');

const router = express.Router();

// Public route to get years for registration
router.get('/years', async (req, res) => {
  try {
    const years = await Year.find({ isActive: true });
    res.json({ success: true, years });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Public route to get sections for registration
router.get('/sections', async (req, res) => {
  try {
    const sections = await Section.find({ isActive: true }).populate('yearId');
    res.json({ success: true, sections });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;