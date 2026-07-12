import mongoose from "mongoose";
import config from "./index.js";
import logger from "./logger.js";

class MongoConnection {
    constructor() {
        this.connection = null;
    }

    /**
     * 
     * @returns {Promise<mongoose.connection}
     */

    async connect() {
        try {
            if (this.connection) {
                logger.info('MongoDB connection already established');
                return this.connection;
            }

            await mongoose.connect(config.mongodb_uri, {
                dbName: config.mongodb_dbName,
            });
            this.connection = mongoose.connection;
            logger.info(`MongoDB connected successfully: ${config.mongodb_uri}`);
            this.connection.on('error', err => {
                logger.error('MongoDB connection error:', err);
            })
            this.connection.on('disconnected', () => {
                logger.warn('MongoDB connection lost');
            })
            return this.connection;
        } catch (error) {
            console.error("MongoDB Error");
            console.error(error);
            console.error(error.stack);
            throw error;
        }
    }

    async disconnect() {
        try {
            if (this.connection) {
                await mongoose.disconnect();
                this.connection = null;
                logger.info('MongoDB connection closed');
            }
        } catch (error) {
            logger.error('Error disconnecting from MongoDB:', error);
        }
    }
    // for testig which connection ,get active connection
    async getConnection() {
        return this.connection;
    }

}

export default new MongoConnection();