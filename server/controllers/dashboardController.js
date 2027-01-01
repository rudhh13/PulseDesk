const Incident = require('../models/Incident');

const getDashboardStats = async (req, res, next) => {
  try {
    let query = {};

    if (req.user.role === 'support_agent') {
      query.$or = [
        { reportedBy: req.user.id },
        { assignedTo: req.user.id },
      ];
    }

    const stats = await Incident.aggregate([
      { $match: query },
      {
        $facet: {
          total: [{ $count: 'count' }],
          byStatus: [
            {
              $group: {
                _id: '$status',
                count: { $sum: 1 },
              },
            },
          ],
          byPriority: [
            {
              $group: {
                _id: '$priority',
                count: { $sum: 1 },
              },
            },
          ],
        },
      },
    ]);

    const total = stats[0].total[0]?.count || 0;
    const statusDistribution = stats[0].byStatus;
    const priorityDistribution = stats[0].byPriority;

    const open = statusDistribution.find(s => s._id === 'Open')?.count || 0;
    const inProgress = statusDistribution.find(s => s._id === 'In Progress')?.count || 0;
    const resolved = statusDistribution.find(s => s._id === 'Resolved')?.count || 0;
    const critical = priorityDistribution.find(p => p._id === 'Critical')?.count || 0;

    const recentIncidents = await Incident.find(query)
      .populate('reportedBy', 'name email')
      .populate('assignedTo', 'name email')
      .sort({ updatedAt: -1 })
      .limit(5);

    res.json({
      success: true,
      data: {
        total,
        open,
        inProgress,
        resolved,
        critical,
        statusDistribution,
        priorityDistribution,
        recentIncidents,
      },
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { getDashboardStats };
