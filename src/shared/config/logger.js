import winston from "winston";
import config from "./index.js"

/**
 * Winston logger configuration
 * Console transport is ALWAYS active so logs appear in Render/cloud stdout.
 * File transports are kept for local debugging convenience.
 */
const logger = winston.createLogger({
    // Use 'debug' level everywhere so nothing is silently dropped
    level: 'debug',
    format: winston.format.combine(
        winston.format.timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }),
        winston.format.errors({ stack: true }),
        winston.format.splat(),
        winston.format.json()
    ),
    defaultMeta: { service: "api-monitoring" },
    transports: [
        // CRITICAL: Console MUST be here so Render can capture logs via stdout
        new winston.transports.Console({
            format: winston.format.combine(
                winston.format.colorize(),
                winston.format.printf(({ timestamp, level, message, service, ...meta }) => {
                    const metaStr = Object.keys(meta).length ? ' ' + JSON.stringify(meta) : '';
                    return `[${timestamp}] ${level} [${service}]: ${message}${metaStr}`;
                })
            )
        }),
        new winston.transports.File({ filename: 'logs/error.log', level: "error" }),
        new winston.transports.File({ filename: 'logs/combined.log' }),
    ],
})

export default logger