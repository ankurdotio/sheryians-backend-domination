import rateLimit from "express-rate-limit";
import type { Options } from "express-rate-limit";
import { sendError } from "./response.js";



export const createRateLimiter = (message: string, options: Partial<Options>) => {
    return rateLimit({
        windowMs: 15 * 60 * 1000, // 15 minutes
        max: 100,
        // legacyHeaders: false,
        handler: (_req, res) => {
            sendError(res, 429, message);
        },
        ...options
    })
}

export const appRateLimiter = createRateLimiter('Too many requests, please try again later.', {});

export const authRateLimiter = createRateLimiter('Too many authentication attempts, please try again later.', {
    max: 5,
})