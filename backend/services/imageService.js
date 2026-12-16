const fs = require('fs');
const path = require('path');
const { cloudinary, isCloudinaryConfigured } = require('../config/cloudinary');

const UPLOADS_DIR = path.join(__dirname, '..', 'uploads');

const ensureUploadsDir = () => {
  if (!fs.existsSync(UPLOADS_DIR)) {
    fs.mkdirSync(UPLOADS_DIR, { recursive: true });
  }
};

const uploadImage = async (file, folder = 'spicecraft') => {
  if (!file) return { url: '', publicId: '' };

  if (isCloudinaryConfigured()) {
    return new Promise((resolve, reject) => {
      const stream = cloudinary.uploader.upload_stream(
        { folder, resource_type: 'image' },
        (error, result) => {
          if (error) return reject(error);
          resolve({ url: result.secure_url, publicId: result.public_id });
        }
      );
      stream.end(file.buffer);
    });
  }

  ensureUploadsDir();
  const ext = path.extname(file.originalname || '.jpg') || '.jpg';
  const safeName = `${Date.now()}-${Math.round(Math.random() * 1e6)}${ext}`;
  const destPath = path.join(UPLOADS_DIR, safeName);
  fs.writeFileSync(destPath, file.buffer);
  return {
    url: `/uploads/${safeName}`,
    publicId: safeName,
  };
};

const deleteImage = async (publicId) => {
  if (!publicId) return;

  if (isCloudinaryConfigured()) {
    try {
      await cloudinary.uploader.destroy(publicId);
    } catch (err) {
      console.warn('Cloudinary delete skipped:', err.message);
    }
    return;
  }

  const localPath = path.join(UPLOADS_DIR, path.basename(publicId));
  if (fs.existsSync(localPath)) {
    fs.unlinkSync(localPath);
  }
};

module.exports = { uploadImage, deleteImage, UPLOADS_DIR };
