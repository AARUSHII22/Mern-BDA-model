const Lead = require('../models/Lead');

// @desc    Get all leads with filtering, search, pagination
// @route   GET /api/leads
// @access  Private
const getLeads = async (req, res) => {
  try {
    const { status, assignedTo, search, page = 1, limit = 10 } = req.query;

    const filter = {};

    if (status)     filter.status     = status;
    if (assignedTo) filter.assignedTo = assignedTo;
    if (search) {
      filter.$or = [
        { title:       { $regex: search, $options: 'i' } },
        { company:     { $regex: search, $options: 'i' } },
        { contactName: { $regex: search, $options: 'i' } },
      ];
    }

    const pageNum  = parseInt(page,  10);
    const limitNum = parseInt(limit, 10);
    const skip     = (pageNum - 1) * limitNum;

    const [leads, total] = await Promise.all([
      Lead.find(filter)
        .populate('assignedTo', 'name email')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limitNum),
      Lead.countDocuments(filter),
    ]);

    return res.status(200).json({
      leads,
      total,
      page:  pageNum,
      pages: Math.ceil(total / limitNum),
    });
  } catch (error) {
    console.error('getLeads error:', error.message);
    return res.status(500).json({ message: error.message });
  }
};

// @desc    Create a new lead
// @route   POST /api/leads
// @access  Private
const createLead = async (req, res) => {
  try {
    const created = await Lead.create({
      ...req.body,
      assignedTo: req.body.assignedTo || req.user._id,
    });
    // Populate so the frontend card renders immediately
    const lead = await Lead.findById(created._id).populate('assignedTo', 'name email');
    return res.status(201).json({ lead });
  } catch (error) {
    console.error('createLead error:', error.message);
    return res.status(500).json({ message: error.message });
  }
};

// @desc    Get single lead by ID
// @route   GET /api/leads/:id
// @access  Private
const getLeadById = async (req, res) => {
  try {
    const lead = await Lead.findById(req.params.id)
      .populate('assignedTo', 'name email')
      .populate('notes.addedBy', 'name');

    if (!lead) {
      return res.status(404).json({ message: 'Lead not found' });
    }

    return res.status(200).json({ lead });
  } catch (error) {
    console.error('getLeadById error:', error.message);
    return res.status(500).json({ message: error.message });
  }
};

// @desc    Update a lead
// @route   PUT /api/leads/:id
// @access  Private
const updateLead = async (req, res) => {
  try {
    const lead = await Lead.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    ).populate('assignedTo', 'name email');

    if (!lead) {
      return res.status(404).json({ message: 'Lead not found' });
    }

    return res.status(200).json({ lead });
  } catch (error) {
    console.error('updateLead error:', error.message);
    return res.status(500).json({ message: error.message });
  }
};

// @desc    Delete a lead (admin only)
// @route   DELETE /api/leads/:id
// @access  Private/Admin
const deleteLead = async (req, res) => {
  try {
    const lead = await Lead.findByIdAndDelete(req.params.id);

    if (!lead) {
      return res.status(404).json({ message: 'Lead not found' });
    }

    return res.status(200).json({ message: 'Lead deleted successfully' });
  } catch (error) {
    console.error('deleteLead error:', error.message);
    return res.status(500).json({ message: error.message });
  }
};

// @desc    Update lead status only
// @route   PATCH /api/leads/:id/status
// @access  Private
const updateLeadStatus = async (req, res) => {
  try {
    const lead = await Lead.findByIdAndUpdate(
      req.params.id,
      { status: req.body.status },
      { new: true, runValidators: true }
    );

    if (!lead) {
      return res.status(404).json({ message: 'Lead not found' });
    }

    return res.status(200).json({ lead });
  } catch (error) {
    console.error('updateLeadStatus error:', error.message);
    return res.status(500).json({ message: error.message });
  }
};

// @desc    Add a note to a lead
// @route   POST /api/leads/:id/notes
// @access  Private
const addNote = async (req, res) => {
  try {
    const lead = await Lead.findByIdAndUpdate(
      req.params.id,
      {
        $push: {
          notes: {
            text:    req.body.text,
            addedBy: req.user._id,
          },
        },
      },
      { new: true, runValidators: true }
    ).populate('notes.addedBy', 'name');

    if (!lead) {
      return res.status(404).json({ message: 'Lead not found' });
    }

    return res.status(200).json({ lead });
  } catch (error) {
    console.error('addNote error:', error.message);
    return res.status(500).json({ message: error.message });
  }
};

// @desc    Bulk assign leads to a user
// @route   PATCH /api/leads/bulk-assign
// @access  Private
const bulkAssign = async (req, res) => {
  try {
    const { ids, assignedTo } = req.body;
    if (!ids || !Array.isArray(ids) || !ids.length) {
      return res.status(400).json({ message: 'ids array is required' });
    }
    if (!assignedTo) {
      return res.status(400).json({ message: 'assignedTo is required' });
    }
    const result = await Lead.updateMany(
      { _id: { $in: ids } },
      { $set: { assignedTo } }
    );
    return res.status(200).json({ message: `${result.modifiedCount} leads updated`, modifiedCount: result.modifiedCount });
  } catch (error) {
    console.error('bulkAssign error:', error.message);
    return res.status(500).json({ message: error.message });
  }
};

module.exports = {
  getLeads,
  createLead,
  getLeadById,
  updateLead,
  deleteLead,
  updateLeadStatus,
  addNote,
  bulkAssign,
};
