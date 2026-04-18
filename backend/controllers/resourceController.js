const Resource = require('../models/Resource');

const uploadResource = async (req, res, next) => {
  try {
    const { title, description, type, fileUrl, fileName } = req.body;

    if (!title || !type || !fileUrl || !fileName) {
      return res.status(400).json({ message: 'Title, type, fileUrl, and fileName are required.' });
    }

    if (!['video', 'ppt'].includes(type)) {
      return res.status(400).json({ message: 'Type must be either "video" or "ppt".' });
    }

    const resource = await Resource.create({
      title,
      description: description || '',
      type,
      fileUrl,
      fileName,
      uploadedBy: req.user._id,
    });

    res.status(201).json(resource);
  } catch (error) {
    next(error);
  }
};

const getAllResources = async (req, res, next) => {
  try {
    const { type } = req.query;
    const filter = {};
    
    if (type) {
      if (!['video', 'ppt'].includes(type)) {
        return res.status(400).json({ message: 'Invalid type. Must be "video" or "ppt".' });
      }
      filter.type = type;
    }

    const resources = await Resource.find(filter)
      .populate('uploadedBy', 'name email')
      .sort({ createdAt: -1 })
      .select('-__v');

    res.json(resources);
  } catch (error) {
    next(error);
  }
};

const getResourcesByType = async (req, res, next) => {
  try {
    const { type } = req.params;

    if (!['video', 'ppt'].includes(type)) {
      return res.status(400).json({ message: 'Invalid type. Must be "video" or "ppt".' });
    }

    const resources = await Resource.find({ type })
      .populate('uploadedBy', 'name email')
      .sort({ createdAt: -1 })
      .select('-__v');

    res.json(resources);
  } catch (error) {
    next(error);
  }
};

const deleteResource = async (req, res, next) => {
  try {
    const { resourceId } = req.params;

    const resource = await Resource.findById(resourceId);
    if (!resource) {
      return res.status(404).json({ message: 'Resource not found.' });
    }

    if (String(resource.uploadedBy) !== String(req.user._id)) {
      return res.status(403).json({ message: 'You can only delete your own resources.' });
    }

    await Resource.findByIdAndDelete(resourceId);

    res.json({ message: 'Resource deleted successfully' });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  uploadResource,
  getAllResources,
  getResourcesByType,
  deleteResource,
};
