const express = require('express');
const uploadImage = require('../middleware/upload');
const { requireAuth, requireRole } = require('../middleware/auth');
const { AppError, sendSuccess } = require('../utils/apiResponse');

const router = express.Router();

router.post(
  '/',
  requireAuth,
  requireRole('seller', 'admin'),
  uploadImage.single('image'),
  (req, res) => {
    if (!req.file) {
      throw new AppError('Image file is required (field name: "image")', 400);
    }
    return sendSuccess(
      res,
      {
        url: `/uploads/${req.file.filename}`,
        filename: req.file.filename,
        size: req.file.size,
      },
      'Image uploaded successfully',
      201
    );
  }
);

module.exports = router;

