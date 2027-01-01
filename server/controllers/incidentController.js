const Incident = require('../models/Incident');
const User = require('../models/User');
const mongoose = require('mongoose');
const logActivity = require('../utils/activityLogger');
const {
  INCIDENT_CATEGORIES,
  INCIDENT_PRIORITIES,
  INCIDENT_STATUSES,
  canTransitionStatus,
} = require('../utils/constants');

const escapeRegex = (string) => {
  return string.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
};

const getIncidents = async (req, res, next) => {
  try {
    const { status, priority, category, assignedTo, search } = req.query;

    let query = {};

    if (status) {
      if (!INCIDENT_STATUSES.includes(status)) {
        return res.status(400).json({
          success: false,
          error: 'Invalid status value',
        });
      }
      query.status = status;
    }

    if (priority) {
      if (!INCIDENT_PRIORITIES.includes(priority)) {
        return res.status(400).json({
          success: false,
          error: 'Invalid priority value',
        });
      }
      query.priority = priority;
    }

    if (category) {
      if (!INCIDENT_CATEGORIES.includes(category)) {
        return res.status(400).json({
          success: false,
          error: 'Invalid category value',
        });
      }
      query.category = category;
    }

    if (assignedTo) {
      if (!mongoose.Types.ObjectId.isValid(assignedTo)) {
        return res.status(400).json({
          success: false,
          error: 'Invalid assignedTo ID',
        });
      }
      query.assignedTo = assignedTo;
    }

    if (search) {
      const escapedSearch = escapeRegex(search);
      query.$or = [
        { title: { $regex: escapedSearch, $options: 'i' } },
      ];
    }

    if (req.user.role === 'support_agent') {
      const accessQuery = {
        $or: [
          { reportedBy: req.user.id },
          { assignedTo: req.user.id },
        ],
      };
      if (query.$or) {
        query.$and = [accessQuery, { $or: query.$or }];
        delete query.$or;
      } else {
        Object.assign(query, accessQuery);
      }
    }

    const incidents = await Incident.find(query)
      .populate('reportedBy', 'name email')
      .populate('assignedTo', 'name email')
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      count: incidents.length,
      data: incidents,
    });
  } catch (error) {
    next(error);
  }
};

const getIncidentById = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        error: 'Invalid incident ID',
      });
    }

    const incident = await Incident.findById(id)
      .populate('reportedBy', 'name email')
      .populate('assignedTo', 'name email');

    if (!incident) {
      return res.status(404).json({
        success: false,
        error: 'Incident not found',
      });
    }

    if (req.user.role === 'support_agent') {
      if (
        incident.reportedBy._id.toString() !== req.user.id &&
        (!incident.assignedTo || incident.assignedTo._id.toString() !== req.user.id)
      ) {
        return res.status(403).json({
          success: false,
          error: 'Not authorized to access this incident',
        });
      }
    }

    res.json({
      success: true,
      data: incident,
    });
  } catch (error) {
    next(error);
  }
};

const createIncident = async (req, res, next) => {
  try {
    const { title, description, category, priority } = req.body;

    if (!title || !description || !category) {
      return res.status(400).json({
        success: false,
        error: 'Please provide title, description, and category',
      });
    }

    if (!INCIDENT_CATEGORIES.includes(category)) {
      return res.status(400).json({
        success: false,
        error: 'Invalid category',
      });
    }

    if (priority && !INCIDENT_PRIORITIES.includes(priority)) {
      return res.status(400).json({
        success: false,
        error: 'Invalid priority',
      });
    }

    const incident = await Incident.create({
      title,
      description,
      category,
      priority: priority || 'Medium',
      status: 'Open',
      reportedBy: req.user.id,
    });

    await logActivity(incident._id, 'Incident Created', req.user.id, {
      title: incident.title,
      category: incident.category,
    });

    const populatedIncident = await Incident.findById(incident._id)
      .populate('reportedBy', 'name email')
      .populate('assignedTo', 'name email');

    res.status(201).json({
      success: true,
      data: populatedIncident,
    });
  } catch (error) {
    next(error);
  }
};

const updateIncident = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        error: 'Invalid incident ID',
      });
    }

    let incident = await Incident.findById(id);

    if (!incident) {
      return res.status(404).json({
        success: false,
        error: 'Incident not found',
      });
    }

    if (req.user.role === 'support_agent') {
      if (
        incident.reportedBy.toString() !== req.user.id &&
        (!incident.assignedTo || incident.assignedTo.toString() !== req.user.id)
      ) {
        return res.status(403).json({
          success: false,
          error: 'Not authorized to update this incident',
        });
      }
    }

    const { title, description, category, priority, status, assignedTo, resolution } = req.body;

    if (category && !INCIDENT_CATEGORIES.includes(category)) {
      return res.status(400).json({
        success: false,
        error: 'Invalid category',
      });
    }

    if (priority && !INCIDENT_PRIORITIES.includes(priority)) {
      return res.status(400).json({
        success: false,
        error: 'Invalid priority',
      });
    }

    if (status && !INCIDENT_STATUSES.includes(status)) {
      return res.status(400).json({
        success: false,
        error: 'Invalid status',
      });
    }

    if (status && !canTransitionStatus(incident.status, status)) {
      return res.status(400).json({
        success: false,
        error: `Cannot transition from ${incident.status} to ${status}`,
      });
    }

    if (assignedTo && !mongoose.Types.ObjectId.isValid(assignedTo)) {
      return res.status(400).json({
        success: false,
        error: 'Invalid assignedTo ID',
      });
    }

    if (assignedTo) {
      const assignedUser = await User.findById(assignedTo);
      if (!assignedUser) {
        return res.status(400).json({
          success: false,
          error: 'Assigned user not found',
        });
      }
    }

    const changes = {};

    if (title && title !== incident.title) changes.title = { from: incident.title, to: title };
    if (description && description !== incident.description) changes.description = true;
    if (category && category !== incident.category) changes.category = { from: incident.category, to: category };
    if (priority && priority !== incident.priority) changes.priority = { from: incident.priority, to: priority };
    if (status && status !== incident.status) changes.status = { from: incident.status, to: status };
    if (assignedTo && assignedTo !== (incident.assignedTo ? incident.assignedTo.toString() : null)) {
      changes.assignedTo = { from: incident.assignedTo, to: assignedTo };
    }

    incident = await Incident.findByIdAndUpdate(
      id,
      req.body,
      { new: true, runValidators: true }
    ).populate('reportedBy', 'name email')
     .populate('assignedTo', 'name email');

    if (Object.keys(changes).length > 0) {
      await logActivity(incident._id, 'Incident Updated', req.user.id, changes);
    }

    res.json({
      success: true,
      data: incident,
    });
  } catch (error) {
    next(error);
  }
};

const deleteIncident = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        error: 'Invalid incident ID',
      });
    }

    const incident = await Incident.findById(id);

    if (!incident) {
      return res.status(404).json({
        success: false,
        error: 'Incident not found',
      });
    }

    await Incident.deleteOne({ _id: id });

    res.json({
      success: true,
      data: {},
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getIncidents,
  getIncidentById,
  createIncident,
  updateIncident,
  deleteIncident,
};
