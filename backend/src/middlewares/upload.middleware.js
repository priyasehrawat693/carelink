
const multer = require("multer");

// Store uploaded file temporarily in memory.
// Later we will send it to ImageKit or another secure storage service.
const storage = multer.memoryStorage();

// Check the uploaded file's type.
function fileFilter(req, file, callback) {
    const allowedTypes = [
        "image/jpeg",
        "image/png",
        "application/pdf"
    ];

    if (allowedTypes.includes(file.mimetype)) {
        callback(null, true);
    } else {
        callback(
            new Error("Only JPG, PNG and PDF files are allowed")
        );
    }
}

// Configure Multer.
const upload = multer({
    storage: storage,
    fileFilter: fileFilter,
    limits: {
        fileSize: 5 * 1024 * 1024
    }
});

// Export upload middleware.
module.exports = upload;
