import config from "../config/index.js";
import ResponseFormatter from "../utils/responseFormatter.js";
import jwt from "jsonwebtoken";
import logger from "../config/logger.js"

/**
 * Middleware to authenticate requests using JWT.
 */
const authenticate = async (req, res, next) => {
    try {
        let token = null;

        console.log(`[AUTH] ${req.method} ${req.path} | cookies present: ${!!req.cookies} | authToken cookie: ${!!(req.cookies && req.cookies.authToken)}`);

        if (req.cookies && req.cookies.authToken) {
            token = req.cookies.authToken;
            console.log(`[AUTH] Token found in cookie, length: ${token.length}`);
        }

        if (!token) {
            console.log(`[AUTH] 401 - No token found for ${req.method} ${req.path}`);
            logger.warn("Authentication token missing", { path: req.path, method: req.method });
            return res.status(401).json(ResponseFormatter.error("Authentication token is required", 401))
        }

        const decoded = jwt.verify(token, config.jwt.secret);
        const { userId, email, username, role, clientId } = decoded;

        console.log(`[AUTH] Token verified OK | userId: ${userId} | role: ${role} | path: ${req.path}`);

        req.user = {
            userId, email, username, role, clientId
        }

        next()
    } catch (error) {
        console.error(`[AUTH] Token verification FAILED | path: ${req.path} | error: ${error.name} - ${error.message}`);
        logger.error("Authentication failed", {
            error: error.message,
            name: error.name,
            path: req.path
        });

        if (error.name === 'TokenExpiredError') {
            return res.status(401).json(ResponseFormatter.error('Token expired', 401));
        }

        return res.status(401).json(ResponseFormatter.error('Invalid token', 401));
    }
}

export default authenticate