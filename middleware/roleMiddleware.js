// middleware/roleMiddleware.js
module.exports = function(allowedRoles = []) {
    // allowedRoles: array or single string
    if (typeof allowedRoles === 'string') allowedRoles = [allowedRoles];
    return (req, res, next) => {
      if (!req.user) return res.status(401).json({ message: 'Not authenticated' });
      if (!allowedRoles.includes(req.user.role)) {
        return res.status(403).json({ message: 'Forbidden: insufficient role' });
      }
      next();
    };
  };
  