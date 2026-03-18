const errorHandler = (err, req, res, next) => {
  let statusCode = res.statusCode && res.statusCode !== 200 ? res.statusCode : 500;
  let message = err.message || 'Server Error';

  if (err && err.name === 'MulterError' && err.code === 'LIMIT_FILE_SIZE') {
    statusCode = 400;
    message = 'File too large. Please upload an image up to 10MB.';
  }

  if (process.env.NODE_ENV !== 'production') {
    // eslint-disable-next-line no-console
    console.error(err);
  }

  res.status(statusCode).render('partials/error', {
    message,
    statusCode,
  });
};

module.exports = errorHandler;
