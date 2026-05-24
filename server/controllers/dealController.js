const Deal = require('../models/Deal');

// @desc    Get all deals
// @route   GET /api/deals
// @access  Private
const getDeals = async (req, res) => {
  try {
    const deals = await Deal.find()
      .populate('lead',       'title company')
      .populate('assignedTo', 'name')
      .sort({ closeDate: 1 });

    return res.status(200).json({ deals });
  } catch (error) {
    console.error('getDeals error:', error.message);
    return res.status(500).json({ message: error.message });
  }
};

// @desc    Create a deal
// @route   POST /api/deals
// @access  Private
const createDeal = async (req, res) => {
  try {
    const created = await Deal.create({
      ...req.body,
      assignedTo: req.body.assignedTo || req.user._id,
    });
    // Populate so frontend renders immediately
    const deal = await Deal.findById(created._id)
      .populate('lead',       'title company')
      .populate('assignedTo', 'name');
    return res.status(201).json({ deal });
  } catch (error) {
    console.error('createDeal error:', error.message);
    return res.status(500).json({ message: error.message });
  }
};

// @desc    Get single deal by ID
// @route   GET /api/deals/:id
// @access  Private
const getDealById = async (req, res) => {
  try {
    const deal = await Deal.findById(req.params.id)
      .populate('lead',       'title company')
      .populate('assignedTo', 'name email');

    if (!deal) {
      return res.status(404).json({ message: 'Deal not found' });
    }

    return res.status(200).json({ deal });
  } catch (error) {
    console.error('getDealById error:', error.message);
    return res.status(500).json({ message: error.message });
  }
};

// @desc    Update a deal
// @route   PUT /api/deals/:id
// @access  Private
const updateDeal = async (req, res) => {
  try {
    const deal = await Deal.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    )
      .populate('lead',       'title company')
      .populate('assignedTo', 'name');

    if (!deal) {
      return res.status(404).json({ message: 'Deal not found' });
    }

    return res.status(200).json({ deal });
  } catch (error) {
    console.error('updateDeal error:', error.message);
    return res.status(500).json({ message: error.message });
  }
};

// @desc    Delete a deal
// @route   DELETE /api/deals/:id
// @access  Private
const deleteDeal = async (req, res) => {
  try {
    const deal = await Deal.findByIdAndDelete(req.params.id);

    if (!deal) {
      return res.status(404).json({ message: 'Deal not found' });
    }

    return res.status(200).json({ message: 'Deal deleted successfully' });
  } catch (error) {
    console.error('deleteDeal error:', error.message);
    return res.status(500).json({ message: error.message });
  }
};

module.exports = { getDeals, createDeal, getDealById, updateDeal, deleteDeal };
