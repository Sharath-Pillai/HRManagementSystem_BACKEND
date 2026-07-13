import { apiResponse } from '../utils/apiResponse.js';
/**
 * Authorize specific roles
 * Usage: authorize('superadmin', 'hr')
 */
export const authorize = (...roles) => {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      return apiResponse.error(
        res,
        403,
        `Role '${req.user.role}' is not authorized to access this resource.`
      );
    }
    next();
  };
};

