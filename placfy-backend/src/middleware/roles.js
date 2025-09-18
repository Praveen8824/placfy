// requireRoles(...allowedRoles) -> middleware
export const requireRoles = (...allowedRoles) => (req, res, next) => {
  if (!req.user) {
    return res.status(401).json({ message: 'Not authenticated' });
  }
  // If user's role is in allowedRoles -> continue
  if (allowedRoles.includes(req.user.role)) return next();

  // helpful message for debugging
  return res.status(403).json({ message: 'Forbidden: insufficient role' });
};
