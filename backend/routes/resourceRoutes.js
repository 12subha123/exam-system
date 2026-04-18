const express = require('express');
const {
  uploadResource,
  getAllResources,
  getResourcesByType,
  deleteResource,
} = require('../controllers/resourceController');
const { protect } = require('../middleware/auth');
const { authorize } = require('../middleware/role');

const router = express.Router();

// Upload resource (admin only)
router.post('/', protect, authorize('admin'), uploadResource);

// Get resources filtered by type (before general get to avoid conflicts)
router.get('/type/:type', protect, getResourcesByType);

// Get all resources
router.get('/', protect, getAllResources);

// Delete resource (admin only)
router.delete('/:resourceId', protect, authorize('admin'), deleteResource);

module.exports = router;
