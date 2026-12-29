const errorMiddleware = (err, req, res, next) => {
  console.error(err.stack);
  const status = err.status || 500;
  res.status(status).json({
    error: err.expose ? err.message : 'Something went wrong on the server!'
  });
};

module.exports = errorMiddleware;
