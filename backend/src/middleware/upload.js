const multer = require("multer");

const memoryStorage = multer.memoryStorage();

const uploadImage = multer({
  storage: memoryStorage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5 MB in memory
  fileFilter: (req, file, cb) => {
    const allowed = ["image/jpeg", "image/jpg", "image/png", "image/webp"];
    if (allowed.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error("Only JPEG, PNG, and WebP images are supported."));
    }
  },
});

const uploadDocument = multer({
  storage: memoryStorage,
  limits: { fileSize: 8 * 1024 * 1024 }, // 8 MB in memory
  fileFilter: (req, file, cb) => {
    const allowed = ["application/pdf", "text/plain", "text/markdown"];
    const lower = (file.originalname || "").toLowerCase();
    if (allowed.includes(file.mimetype) || lower.endsWith(".md") || lower.endsWith(".txt") || lower.endsWith(".pdf")) {
      cb(null, true);
    } else {
      cb(new Error("Only PDF, TXT, and Markdown (.md) files are supported."));
    }
  },
});

module.exports = { uploadImage, uploadDocument };
