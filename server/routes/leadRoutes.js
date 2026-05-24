const express = require('express');
const router  = express.Router();
const {
  getLeads,
  createLead,
  getLeadById,
  updateLead,
  deleteLead,
  updateLeadStatus,
  addNote,
  bulkAssign,
} = require('../controllers/leadController');
const { protect, adminOnly } = require('../middleware/auth');

// All lead routes require authentication
router.use(protect);

router.route('/')
  .get(getLeads)
  .post(createLead);

// Bulk assign — must be BEFORE /:id to avoid param collision
router.patch('/bulk-assign', bulkAssign);

router.route('/:id')
  .get(getLeadById)
  .put(updateLead)
  .delete(adminOnly, deleteLead);

router.patch('/:id/status', updateLeadStatus);
router.post('/:id/notes',   addNote);

module.exports = router;
