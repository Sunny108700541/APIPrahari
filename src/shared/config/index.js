import dotenv from 'dotenv';
dotenv.config();

const config={
    // server configuration
    node_env:process.env.NODE_ENV ||'development',
    port:parseInt(process.env.PORT || '5000',10),

     mongo:{
        uri:process.env.MONGO_URI || 'mongodb://localhost:27017/Api_monetring',
        dbName:process.env.MONGO_DB_NAME || 'Api_monetring',
    },

    postgres:{
        host:process.env.PG_HOST || 'localhost',
        port:parseInt(process.env.PG_PORT || '5432',10),
        database:process.env.PG_DATABASE || 'api_monitoring',
        user:process.env.PG_USER || 'postgres',
        password:process.env.PG_PASSWORD || 'password',
    },

    rabbitmq:{
        url:process.env.RABBITMQ_URL || 'amqp://localhost:5672',
        queue:process.env.RABBITMQ_QUEUE || 'api_hits',
        publisherConfirms:process.env.RABBITMQ_PUBLISHER_CONFIRMS === 'true' || false,
        retryAttempts:parseInt(process.env.RABBITMQ_RETRY_ATTEMPTS || '3',10),
        retryDelay:parseInt(process.env.RABBITMQ_RETRY_DELAY || '1000',10), // in milliseconds
    },

    jwt:{
        secret:process.env.JWT_SECRET || 'your_jwt_secret',
        expiresIn:process.env.JWT_EXPIRES_IN || '8h',
    },

    rateLimit:{
        windowMs:parseInt(process.env.RATE_LIMIT_WINDOW_MS || '60000',10), // 1 minute
        maxRequests:parseInt(process.env.RATE_LIMIT_MAX_REQUESTS || '100',10), // limit each IP to 100 requests per windowMs
    }


}

export default config;