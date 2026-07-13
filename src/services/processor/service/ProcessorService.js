import logger from '../../../shared/config/logger.js';

export class ProcessorService {
    constructor({ apiHitRepository, metricsRepository }) {
        if (!apiHitRepository || !metricsRepository) throw new Error('ProcessorService requires apiHitRepository and metricsRepository');
        this.apiHitRepository = apiHitRepository;
        this.metricsRepository = metricsRepository;
    };

    getTimeBucket(timestamp, interval = 'hour') {
        const date = new Date(timestamp);

        switch (interval) {
            case 'hour':
                date.setMinutes(0, 0, 0);
                break;
            case 'day':
                date.setHours(0, 0, 0, 0);
                break;
            case 'minute':
                date.setSeconds(0, 0);
                break;
            default:
                date.setMinutes(0, 0, 0);
        }

        return date;
    };

    async processEvent(eventData) {
        let rawEventSaved = false;

        try {
            console.log(`[PROCESSOR] processEvent called | eventId: ${eventData.eventId} | clientId: ${eventData.clientId} | endpoint: ${eventData.endpoint}`);
            logger.info('Processing event data:', {
                eventId: eventData.eventId,
                clientId: eventData.clientId,
                serviceName: eventData.serviceName,
                endpoint: eventData.endpoint,
                method: eventData.method,
            });

            // STEP 1: save data to MongoDB
            console.log(`[PROCESSOR] Saving to MongoDB...`);
            await this.apiHitRepository.save(eventData)
            rawEventSaved = true;
            console.log(`[PROCESSOR] MongoDB save SUCCESS | eventId: ${eventData.eventId}`);

            logger.info('Raw event saved to MongoDB:', {
                eventId: eventData.eventId
            });

            // STEP 2: PG Main data upsert
            console.log(`[PROCESSOR] Updating PostgreSQL metrics...`);
            await this._updateMetricsWithFallback(eventData);
            console.log(`[PROCESSOR] PostgreSQL metrics update SUCCESS | eventId: ${eventData.eventId}`);

            logger.info('Event processed successfully:', {
                eventId: eventData.eventId
            });
        } catch (error) {
            if (!rawEventSaved) {
                console.error(`[PROCESSOR] CRITICAL - MongoDB save FAILED | eventId: ${eventData.eventId} | error: ${error.message}`);
                logger.error('Critical: Failed to save raw event to MongoDB:', {
                    error: error.message,
                    eventId: eventData.eventId,
                });
                throw error;
            }

            console.error(`[PROCESSOR] Non-critical - Metrics update FAILED | eventId: ${eventData.eventId} | error: ${error.message}`);
            logger.error('Non-critical: Raw event saved but metrics update failed:', {
                error: error.message,
                eventId: eventData.eventId,
            });
        }
    }

    async _updateMetricsWithFallback(eventData) {
        try {
            const timeBucket = this.getTimeBucket(eventData.timestamp, "hour")
            console.log(`[PROCESSOR] Upserting metrics | clientId: ${eventData.clientId} | endpoint: ${eventData.endpoint} | timeBucket: ${timeBucket}`);

            const metricsData = {
                clientId: eventData.clientId.toString(),
                serviceName: eventData.serviceName,
                endpoint: eventData.endpoint,
                method: eventData.method,
                totalHits: 1,
                errorHits: eventData.statusCode >= 400 ? 1 : 0,
                avgLatency: eventData.latencyMs,
                minLatency: eventData.latencyMs,
                maxLatency: eventData.latencyMs,
                timeBucket,
            };

            await this.metricsRepository.upsertEndpointMetrics(metricsData);
            console.log(`[PROCESSOR] Metrics upsert SUCCESS | eventId: ${eventData.eventId}`);

            logger.info('Metrics updated successfully', {
                eventId: eventData.eventId,
            });
        } catch (error) {
            console.error(`[PROCESSOR] Metrics upsert FAILED | eventId: ${eventData.eventId} | error: ${error.message}`);
            throw error;
        }
    }

    async cleanupOldEvents(daysToKeeep = 30) {
        try {
            let cutoffDate = new Date();
            cutoffDate.setDate(cutoffDate.getDate() - daysToKeeep);

            const deletedCount = await this.apiHitRepository.deleteOldHits(cutoffDate)
            return deletedCount;
        } catch (error) {
            logger.error('Error during cleanup:', error);
            throw error;
        }
    }
}