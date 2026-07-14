import jwt from "jsonwebtoken";
import { asyncHandler } from "../utils/asyncHandler.js";
import { apiResponse } from "../utils/apiResponse.js";
import { UserModel } from "../models/User.js";

export const protect = asyncHandler(async (req, res, next) => {
  let token;

  // Check Authorization header
  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith("Bearer ")
  ) {
    token = req.headers.authorization.split(" ")[1];
  }
  // Check httpOnly cookie
  else if (req.cookies && req.cookies.accessToken) {
    token = req.cookies.accessToken;
  }

  if (!token) {
    return apiResponse.error(res, 401, "Not authorized. No token provided.");
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_ACCESS_SECRET);
    req.user = await UserModel.findById(decoded.id).select(
      "-password -refreshToken",
    );

    if (!req.user) {
      return apiResponse.error(res, 401, "User not found.");
    }

    if (req.user.status !== "active") {
      return apiResponse.error(res, 403, "Your account has been suspended.");
    }

    next();
  } catch (err) {
    if (err.name === "TokenExpiredError") {
      return apiResponse.error(res, 401, "Token expired. Please refresh.");
    }
    return apiResponse.error(res, 401, "Not authorized. Invalid token.");
  }
});
