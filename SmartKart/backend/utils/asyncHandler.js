// Wraps an async route handler so any rejected promise / thrown error
// is explicitly forwarded to Express's error handler via next(err).
// Express 5 does this automatically, but wrapping explicitly keeps
// behavior consistent and correct even if the app is ever downgraded
// to Express 4, and makes error handling consistent across the codebase.
function asyncHandler(fn) {
  return function wrapped(req, res, next) {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
}

module.exports = asyncHandler;
