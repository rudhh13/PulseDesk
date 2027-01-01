const Comment = require('../models/Comment');
const Incident = require('../models/Incident');
const mongoose = require('mongoose');
const logActivity = require('../utils/activityLogger');

const getComments = async (req, res, next) => {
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

    if (req.user.role === 'support_agent') {
      if (
        incident.reportedBy.toString() !== req.user.id &&
        (!incident.assignedTo || incident.assignedTo.toString() !== req.user.id)
      ) {
        return res.status(403).json({
          success: false,
          error: 'Not authorized to access this incident',
        });
      }
    }

    const comments = await Comment.find({ incident: id })
      .populate('author', 'name email')
      .sort({ createdAt: 1 });

    res.json({
      success: true,
      count: comments.length,
      data: comments,
    });
  } catch (error) {
    next(error);
  }
};

const createComment = async (req, res, next) => {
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

    if (req.user.role === 'support_agent') {
      if (
        incident.reportedBy.toString() !== req.user.id &&
        (!incident.assignedTo || incident.assignedTo.toString() !== req.user.id)
      ) {
        return res.status(403).json({
          success: false,
          error: 'Not authorized to access this incident',
        });
      }
    }

    const { content } = req.body;

    if (!content || content.trim().length === 0) {
      return res.status(400).json({
        success: false,
        error: 'Please provide comment content',
      });
    }

    const comment = await Comment.create({
      incident: id,
      author: req.user.id,
      content: content.trim(),
    });

    await logActivity(id, 'Comment Added', req.user.id, {
      comment: content.substring(0, 50) + (content.length > 50 ? '...' : ''),
    });

    const populatedComment = await Comment.findById(comment._id)
      .populate('author', 'name email');

    res.status(201).json({
      success: true,
      data: populatedComment,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { getComments, createComment };
