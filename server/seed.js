require('dotenv').config();
require('dns').setServers(['8.8.8.8']);
const mongoose = require('mongoose');
const bcrypt   = require('bcryptjs');

const User     = require('./models/User');
const Lead     = require('./models/Lead');
const Deal     = require('./models/Deal');
const Activity = require('./models/Activity');

// ─── Helper ──────────────────────────────────────────────────────────────────
const rand = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;
const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];

const STATUSES    = ['new', 'contacted', 'qualified', 'proposal', 'won', 'lost'];
const PRIORITIES  = ['low', 'medium', 'high'];
const SOURCES     = ['cold-call', 'referral', 'website', 'email', 'other'];
const ACT_TYPES   = ['call', 'email', 'meeting', 'note', 'follow-up'];
const DEAL_STAGES = ['negotiation', 'contract-sent', 'closed-won', 'closed-lost'];

const COMPANIES = [
  'Bharat Forge Ltd',
  'Kirloskar Industries',
  'Tata Metaliks',
  'Mahindra CIE',
  'Amtek Auto',
  'Sundram Fasteners',
  'Schaeffler India',
  'SKF India',
  'Timken India',
  'Grindmaster Machines',
  'Lakshmi Machine Works',
  'HMT Machine Tools',
  'Ace Designers',
  'BEML Limited',
  'Elgi Equipments',
  'Atlas Copco India',
  'Thermax Ltd',
  'Cummins India',
  'Greaves Cotton',
  'AIA Engineering',
];

const CONTACT_FIRST = ['Arjun','Meena','Suresh','Kavya','Rajesh','Anita','Vikram','Deepa','Sanjay','Pooja'];
const CONTACT_LAST  = ['Sharma','Iyer','Nair','Verma','Patel','Rao','Singh','Gupta','Kumar','Mehta'];
const randomContact = () => `${pick(CONTACT_FIRST)} ${pick(CONTACT_LAST)}`;

const OUTCOMES = [
  'Interested, follow-up scheduled',
  'No answer, left voicemail',
  'Meeting confirmed for next week',
  'Sent product brochure',
  'Requested demo',
  'Budget approval pending',
  'Decision delayed by quarter',
  'Positive response received',
  'Referred to procurement team',
  'Price negotiation ongoing',
];

const DESCRIPTIONS = [
  'Initial outreach call to introduce our solutions',
  'Sent product catalogue and pricing sheet via email',
  'On-site meeting with procurement head',
  'Follow-up on proposal submitted last week',
  'Demo scheduled for next Thursday',
  'Discussed customisation requirements over call',
  'Shared case study of similar client implementation',
  'Noted client pain points for tailored pitch',
  'Called to check on proposal review status',
  'Met with CEO and technical team for presentation',
  'Negotiated pricing and payment terms',
  'Followed up on pending contract signatures',
  'Provided references from existing clients',
  'Clarified technical specifications requested',
  'Addressed procurement objections on warranty',
];

// ─── Main Seed Function ───────────────────────────────────────────────────────
const seed = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('✅  MongoDB connected');

    // ── Clear all collections ──────────────────────────────────────────────
    await Promise.all([
      User.deleteMany({}),
      Lead.deleteMany({}),
      Deal.deleteMany({}),
      Activity.deleteMany({}),
    ]);
    console.log('🗑️   Collections cleared');

    // ── Create users ───────────────────────────────────────────────────────
    const SALT = 10;
    const userData = [
      { name: 'Admin User', email: 'admin@bda.com', password: 'admin123', role: 'admin',   team: 'Management'  },
      { name: 'Ravi Kumar', email: 'ravi@bda.com',  password: 'bda123',   role: 'bda',     team: 'North India'  },
      { name: 'Priya Singh',email: 'priya@bda.com', password: 'bda123',   role: 'bda',     team: 'South India'  },
    ];

    const createdUsers = await Promise.all(
      userData.map(async (u) => {
        const hashed = await bcrypt.hash(u.password, SALT);
        return User.create({ ...u, password: hashed });
      })
    );

    const [admin, ravi, priya] = createdUsers;
    const bdaUsers = [ravi, priya];
    console.log('👤  Users created');

    // ── Create leads ───────────────────────────────────────────────────────
    // Distribute statuses evenly across 20 leads (6 statuses → 3-4 each)
    const statusPool = [
      ...Array(4).fill('new'),
      ...Array(4).fill('contacted'),
      ...Array(3).fill('qualified'),
      ...Array(3).fill('proposal'),
      ...Array(3).fill('won'),
      ...Array(3).fill('lost'),
    ]; // 20 items

    const leadData = COMPANIES.map((company, i) => ({
      title:             `${company} – Manufacturing Solutions`,
      company,
      contactName:       randomContact(),
      phone:             `+91 ${rand(70000, 99999)} ${rand(10000, 99999)}`,
      email:             `procurement@${company.toLowerCase().replace(/[^a-z0-9]/g, '')}.com`,
      status:            statusPool[i],
      value:             rand(50000, 2000000),
      assignedTo:        bdaUsers[i % 2]._id,          // alternate Ravi / Priya
      priority:          PRIORITIES[i % 3],
      source:            SOURCES[i % 5],
      expectedCloseDate: new Date(Date.now() + rand(30, 180) * 24 * 60 * 60 * 1000),
      notes:             [],
    }));

    const createdLeads = await Lead.insertMany(leadData);
    console.log(`📋  ${createdLeads.length} leads created`);

    // ── Create deals (first 8 leads) ───────────────────────────────────────
    const dealStagePool = ['negotiation', 'contract-sent', 'closed-won', 'closed-lost',
                           'negotiation', 'closed-won',    'contract-sent', 'closed-lost'];

    const dealData = createdLeads.slice(0, 8).map((lead, i) => ({
      title:      `${lead.company} – Deal`,
      lead:       lead._id,
      value:      Math.round(lead.value * (0.85 + Math.random() * 0.3)),
      stage:      dealStagePool[i],
      probability: [40, 60, 100, 0, 35, 100, 65, 0][i],
      assignedTo: bdaUsers[i % 2]._id,
      closeDate:  new Date(Date.now() + rand(-30, 120) * 24 * 60 * 60 * 1000),
      notes:      `Deal initiated after ${pick(['proposal review', 'demo', 'site visit', 'referral check'])}`,
    }));

    const createdDeals = await Deal.insertMany(dealData);
    console.log(`💼  ${createdDeals.length} deals created`);

    // ── Create activities (30) ─────────────────────────────────────────────
    const activityData = Array.from({ length: 30 }, (_, i) => ({
      type:        ACT_TYPES[i % ACT_TYPES.length],
      description: DESCRIPTIONS[i % DESCRIPTIONS.length],
      lead:        createdLeads[i % createdLeads.length]._id,
      performedBy: bdaUsers[i % 2]._id,
      outcome:     OUTCOMES[i % OUTCOMES.length],
    }));

    const createdActivities = await Activity.insertMany(activityData);
    console.log(`📌  ${createdActivities.length} activities created`);

    // ── Done ───────────────────────────────────────────────────────────────
    console.log('\n🎉  Seed complete!');
    console.log('    Users:');
    console.log('      admin@bda.com  / admin123  (Admin)');
    console.log('      ravi@bda.com   / bda123    (BDA – North India)');
    console.log('      priya@bda.com  / bda123    (BDA – South India)');

    process.exit(0);
  } catch (error) {
    console.error('❌  Seed error:', error.message);
    process.exit(1);
  }
};

seed();
