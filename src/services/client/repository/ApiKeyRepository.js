import BaseApiKeyRepository from "./BaseApiKeyRepository.js";
import ApiKey from "../../../shared/models/ApiKey.js";
import logger from "../../../shared/config/logger.js";

class MongoApiKeyRepository extends BaseApiKeyRepository {
    constructor() {
        super(ApiKey);
    }

    async create(apiKeyData) {
        try {
            const apiKey = new this.model(apiKeyData);
            await apiKey.save();
            logger.info('API Key created in MongoDB', {
                keyId: apiKey.keyId,
                clientId: apiKey.clientId
            });
            return apiKey;
        } catch (error) {
            logger.error('Error creating API key in db', error);
            throw error;
        }
    }

    async findByKeyValue(keyValue, includeInactive = false) {
        try {
            const query = { keyValue };
            if (!includeInactive) {
                query.isActive = true;
            }
            const apiKey = await this.model.findOne(query).populate('clientId');
            return apiKey;
        } catch (error) {
            logger.error('Error finding API key by value:', error);
            throw error;
        }
    }

    async findByClientId(clientId, filters = {}) {
        try {
            const query = { clientId, ...filters };
            const apiKeys = await this.model.find(query);
            return apiKeys;
        } catch (error) {
            logger.error('Error finding API keys by client ID:', error);
            throw error;
        }
    }

    async countByClientId(clientId, filters = {}) {
        try {
            const query = { clientId, ...filters };
            const count = await this.model.countDocuments(query);
            return count;
        } catch (error) {
            logger.error('Error counting API keys by client ID:', error);
            throw error;
        }
    }
}

export default new MongoApiKeyRepository();
