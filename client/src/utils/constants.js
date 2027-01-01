export const INCIDENT_CATEGORIES = ['Hardware', 'Software', 'Network', 'Account Access', 'Other'];
export const INCIDENT_PRIORITIES = ['Low', 'Medium', 'High', 'Critical'];
export const INCIDENT_STATUSES = ['Open', 'In Progress', 'Resolved', 'Closed'];
export const USER_ROLES = ['admin', 'support_agent'];

export const STATUS_TRANSITIONS = {
  'Open': ['In Progress', 'Closed'],
  'In Progress': ['Open', 'Resolved', 'Closed'],
  'Resolved': ['Open', 'In Progress', 'Closed'],
  'Closed': ['Open', 'In Progress'],
};

export const canTransitionStatus = (fromStatus, toStatus) => {
  if (fromStatus === toStatus) return true;
  const allowedTransitions = STATUS_TRANSITIONS[fromStatus];
  return allowedTransitions && allowedTransitions.includes(toStatus);
};

export const getStatusColor = (status) => {
  switch (status) {
    case 'Open':
      return 'bg-blue-100 text-blue-700';
    case 'In Progress':
      return 'bg-orange-100 text-orange-700';
    case 'Resolved':
      return 'bg-green-100 text-green-700';
    case 'Closed':
      return 'bg-gray-100 text-gray-700';
    default:
      return 'bg-gray-100 text-gray-700';
  }
};

export const getPriorityColor = (priority) => {
  switch (priority) {
    case 'Critical':
      return 'bg-red-100 text-red-700';
    case 'High':
      return 'bg-orange-100 text-orange-700';
    case 'Medium':
      return 'bg-yellow-100 text-yellow-700';
    case 'Low':
      return 'bg-green-100 text-green-700';
    default:
      return 'bg-gray-100 text-gray-700';
  }
};

export const CHART_COLORS = {
  Open: '#6366f1',
  'In Progress': '#f59e0b',
  Resolved: '#10b981',
  Closed: '#6b7280',
  Low: '#10b981',
  Medium: '#f59e0b',
  High: '#ef4444',
  Critical: '#dc2626',
};
