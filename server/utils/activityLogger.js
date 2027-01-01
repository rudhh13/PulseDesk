const Activity = require('../models/Activity');

const logActivity = async (incidentId, action, userId, details = {}) => {
  try {
    await Activity.create({
      incident: incidentId,
      action,
      performedBy: userId,
      details,
    });
  } catch (error) {
    console.error('Error logging activity:', error);
  }
};

module.exports = logActivity;
