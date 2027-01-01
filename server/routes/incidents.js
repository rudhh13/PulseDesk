const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/auth');
const {
  getIncidents,
  getIncidentById,
  createIncident,
  updateIncident,
  deleteIncident,
} = require('../controllers/incidentController');

router.route('/')
  .get(protect, getIncidents)
  .post(protect, createIncident);

router.route('/:id')
  .get(protect, getIncidentById)
  .put(protect, updateIncident)
  .delete(protect, authorize('admin'), deleteIncident);

router.route('/:id/comments')
  .get(protect, require('../controllers/commentController').getComments)
  .post(protect, require('../controllers/commentController').createComment);

module.exports = router;
