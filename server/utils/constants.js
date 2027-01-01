const INCIDENT_CATEGORIES = ['Hardware', 'Software', 'Network', 'Account Access', 'Other'];
const INCIDENT_PRIORITIES = ['Low', 'Medium', 'High', 'Critical'];
const INCIDENT_STATUSES = ['Open', 'In Progress', 'Resolved', 'Closed'];
const USER_ROLES = ['admin', 'support_agent'];

const STATUS_TRANSITIONS = {
  'Open': ['In Progress', 'Closed'],
  'In Progress': ['Open', 'Resolved', 'Closed'],
  'Resolved': ['Open', 'In Progress', 'Closed'],
  'Closed': ['Open', 'In Progress'],
};

const canTransitionStatus = (fromStatus, toStatus) => {
  if (fromStatus === toStatus) return true;
  const allowedTransitions = STATUS_TRANSITIONS[fromStatus];
  return allowedTransitions && allowedTransitions.includes(toStatus);
};

module.exports = {
  INCIDENT_CATEGORIES,
  INCIDENT_PRIORITIES,
  INCIDENT_STATUSES,
  USER_ROLES,
  STATUS_TRANSITIONS,
  canTransitionStatus,
};
