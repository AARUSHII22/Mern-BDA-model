const mongoose = require('mongoose');
const Lead     = require('../models/Lead');
const Deal     = require('../models/Deal');
const Activity = require('../models/Activity');

const MONTH_NAMES = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];

// @desc    Get dashboard summary stats
// @route   GET /api/dashboard
// @access  Private
const getDashboard = async (req, res) => {
  try {
    // Date boundary: 6 months ago
    const sixMonthsAgo = new Date();
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 5);
    sixMonthsAgo.setDate(1);
    sixMonthsAgo.setHours(0, 0, 0, 0);

    const [
      totalLeads,
      totalDeals,
      pipelineAgg,
      wonLeads,
      leadsByStatusAgg,
      monthlyLeadsAgg,
      topPerformersAgg,
      recentActivities,
    ] = await Promise.all([

      // 1. Total leads
      Lead.countDocuments(),

      // 2. Total closed-won deals
      Deal.countDocuments({ stage: 'closed-won' }),

      // 3. Pipeline value (leads not won/lost)
      Lead.aggregate([
        { $match: { status: { $nin: ['won', 'lost'] } } },
        { $group: { _id: null, total: { $sum: '$value' } } },
      ]),

      // 4. Won leads count for conversion rate
      Lead.countDocuments({ status: 'won' }),

      // 5. Leads grouped by status
      Lead.aggregate([
        { $group: { _id: '$status', count: { $sum: 1 } } },
        { $sort:  { _id: 1 } },
      ]),

      // 6. Monthly leads (last 6 months)
      Lead.aggregate([
        { $match: { createdAt: { $gte: sixMonthsAgo } } },
        {
          $group: {
            _id: {
              year:  { $year:  '$createdAt' },
              month: { $month: '$createdAt' },
            },
            count: { $sum: 1 },
          },
        },
        { $sort: { '_id.year': 1, '_id.month': 1 } },
      ]),

      // 7. Top performers — closed-won deals grouped by assignedTo
      Deal.aggregate([
        { $match: { stage: 'closed-won' } },
        {
          $group: {
            _id:        '$assignedTo',
            totalValue: { $sum: '$value' },
            dealCount:  { $sum: 1 },
          },
        },
        { $sort: { totalValue: -1 } },
        { $limit: 5 },
        {
          $lookup: {
            from:         'users',
            localField:   '_id',
            foreignField: '_id',
            as:           'userInfo',
          },
        },
        {
          $project: {
            totalValue: 1,
            dealCount:  1,
            name: { $arrayElemAt: ['$userInfo.name', 0] },
          },
        },
      ]),

      // 8. Recent activities
      Activity.find()
        .sort({ createdAt: -1 })
        .limit(10)
        .populate('lead',        'title')
        .populate('performedBy', 'name'),
    ]);

    // Format pipeline value
    const totalPipelineValue = pipelineAgg.length > 0 ? pipelineAgg[0].total : 0;

    // Conversion rate
    const conversionRate = totalLeads > 0
      ? ((wonLeads / totalLeads) * 100).toFixed(1)
      : '0.0';

    // Format leadsByStatus: [{ status, count }]
    const leadsByStatus = leadsByStatusAgg.map((item) => ({
      status: item._id,
      count:  item.count,
    }));

    // Format monthlyLeads: [{ month: 'Jan', count }]
    const monthlyLeads = monthlyLeadsAgg.map((item) => ({
      month: MONTH_NAMES[item._id.month - 1],
      count: item.count,
    }));

    // Format topPerformers
    const topPerformers = topPerformersAgg.map((item) => ({
      name:       item.name || 'Unknown',
      totalValue: item.totalValue,
      dealCount:  item.dealCount,
    }));

    return res.status(200).json({
      totalLeads,
      totalDeals,
      totalPipelineValue,
      conversionRate,
      leadsByStatus,
      monthlyLeads,
      topPerformers,
      recentActivities,
    });
  } catch (error) {
    console.error('getDashboard error:', error.message);
    return res.status(500).json({ message: error.message });
  }
};

module.exports = { getDashboard };
