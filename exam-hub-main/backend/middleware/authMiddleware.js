function authMiddleware(req, res, next) {
    const userId = req.headers["x-user-id"];
    const userRole = req.headers["x-user-role"];
  if (!userId || !userRole) {
    return res.status(401).json({ message: "Not authenticated" });
  }
  req.userId = userId;
  req.userRole = userRole;
  next();
}

function roleGuard(role) {
  return function (req, res, next) {
    if (req.userRole !== role) {
      return res.status(403).json({ message: "Access denied" });
    }
    next();
  };
}

export { authMiddleware, roleGuard };
