import dotenv from 'dotenv';
dotenv.config();

const pgUrl = process.env.DATABASE_URL ? new URL(process.env.DATABASE_URL) : null;
const mongoUri = process.env.MONGODB_URI || process.env.MONGO_URI || 'mongodb://localhost:27017/Apimonitoring';

const config={
    // server configuration
    node_env:process.env.NODE_ENV ||'development',
    port:parseInt(process.env.PORT || '5000',10),
    frontendUrl: process.env.FRONTEND_URL ? process.env.FRONTEND_URL.split(',') : 'http://localhost:5173',

    // Expose top-level properties expected by mongodb.js
    mongodb_uri: mongoUri,
    mongodb_dbName: process.env.MONGO_DB_NAME || 'Apimonitoring',

     mongo:{
        uri: mongoUri,
        dbName: process.env.MONGO_DB_NAME || 'Apimonitoring',
    },

    postgres:{
        host: pgUrl ? pgUrl.hostname : (process.env.PG_HOST || 'localhost'),
        port: pgUrl ? parseInt(pgUrl.port || '5432', 10) : parseInt(process.env.PG_PORT || '5432',10),
        database: pgUrl ? pgUrl.pathname.substring(1) : (process.env.PG_DATABASE || 'api_monitoring'),
        user: pgUrl ? pgUrl.username : (process.env.PG_USER || 'postgres'),
        password: pgUrl ? pgUrl.password : (process.env.PG_PASSWORD || 'password'),
        ssl: process.env.NODE_ENV === 'production' ? { rejectUnauthorized: false } : false,
    },

    rabbitmq:{
        url:process.env.RABBITMQ_URL || 'amqp://api_user:secure_password@localhost:5672/api_monitoring',
        queue:process.env.RABBITMQ_QUEUE || 'api_hits',
        publisherConfirms:process.env.RABBITMQ_PUBLISHER_CONFIRMS === 'true' || false,
        retryAttempts:parseInt(process.env.RABBITMQ_RETRY_ATTEMPTS || '3',10),
        retryDelay:parseInt(process.env.RABBITMQ_RETRY_DELAY || '1000',10), // in milliseconds
    },

    jwt:{
        secret:process.env.JWT_SECRET || 'your_jwt_secret',
        expiresIn:process.env.JWT_EXPIRES_IN || '8h',
    },

    cookie:{
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        // expiresIn in milliseconds (8 hours)
        expiresIn: parseInt(process.env.COOKIE_EXPIRES_IN || String(8 * 60 * 60 * 1000), 10),
    },

    rateLimit:{
        windowMs:parseInt(process.env.RATE_LIMIT_WINDOW_MS || '60000',10), // 1 minute
        maxRequests:parseInt(process.env.RATE_LIMIT_MAX_REQUESTS || '100',10), // limit each IP to 100 requests per windowMs
    }


}

export default config;