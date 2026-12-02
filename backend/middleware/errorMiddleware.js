const errorMiddleware = (err, req, res, next) => {
  console.error("Global Error:", err.message);

  // Multer file upload error
  if (err.name === "MulterError") {
    return res.status(400).json({
      success: false,
      message: err.message,
    });
  }

  // Invalid file type or other validation error
  if (err.message.includes("Only JPG")) {
    return res.status(400).json({
      success: false,
      message: err.message,
    });
  }

  const statusCode = err.statusCode || 500;

  return res.status(statusCode).json({
    success: false,
    message: statusCode === 500 ? "Internal Server Error" : err.message,
  });
};

export default errorMiddleware;
