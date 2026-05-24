const mongoose = require('mongoose');

const dealSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Title is required'],
      trim: true,
    },
    lead: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Lead',
    },
    value: {
      type: Number,
      required: [true, 'Deal value is required'],
    },
    stage: {
      type: String,
      enum: ['negotiation', 'contract-sent', 'closed-won', 'closed-lost'],
      default: 'negotiation',
    },
    probability: {
      type: Number,
      min: 0,
      max: 100,
      default: 50,
    },
    assignedTo: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
    closeDate: {
      type: Date,
    },
    notes: {
      type: String,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Deal', dealSchema);
