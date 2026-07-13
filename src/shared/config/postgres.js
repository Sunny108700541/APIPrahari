import pg from "pg"
import config from "./index.js"
import logger from "./logger.js"

const { Pool } = pg;

class PostgresConnection {
    constructor() {
        this.pool = null;
    }

    getPool() {
        if (!this.pool) {
            this.pool = new Pool({
                host: config.postgres.host,
                port: config.postgres.port,
                database: config.postgres.database,
                user: config.postgres.user,
                password: config.postgres.password,
                ssl: config.postgres.ssl,
                max: 20,
                idleTimeoutMillis: 30000,
                connectionTimeoutMillis: 2000,
            })

            this.pool.on("error", err => {
                logger.error("Unexpected error on idle PG client", err)
            })

            logger.info("PG Pool Created")
        }
        return this.pool;
    }

    async testConnection() {
        try {
            const pool = this.getPool();
            const client = await pool.connect();
            const result = await client.query("SELECT NOW()")
            client.release();

            logger.info(`PG connected successfully at ${result.rows[0].now}`);
            console.log(`[POSTGRES] Connected successfully at ${result.rows[0].now}`);

            // Auto-run schema migration so the table always exists in production
            await this.runMigrations();
        } catch (error) {
            console.error("[POSTGRES] Connection/migration error:");
            console.error(error);
            console.error(error.stack);
            throw error;
        }
    }

    async runMigrations() {
        console.log('[POSTGRES] Running schema migrations...');
        const sql = `
            CREATE TABLE IF NOT EXISTS endpoint_metrics (
                id SERIAL PRIMARY KEY,
                client_id VARCHAR(24) NOT NULL,
                service_name VARCHAR(255) NOT NULL,
                endpoint VARCHAR(500) NOT NULL,
                method VARCHAR(10) NOT NULL,
                time_bucket TIMESTAMP NOT NULL,
                total_hits INTEGER DEFAULT 0,
                error_hits INTEGER DEFAULT 0,
                avg_latency NUMERIC(10,3) DEFAULT 0.000,
                min_latency NUMERIC(10,3) DEFAULT 0.000,
                max_latency NUMERIC(10,3) DEFAULT 0.000,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                UNIQUE(client_id, service_name, endpoint, method, time_bucket)
            );

            CREATE INDEX IF NOT EXISTS idx_endpoint_metrics_client_id ON endpoint_metrics(client_id);
            CREATE INDEX IF NOT EXISTS idx_endpoint_metrics_service ON endpoint_metrics(client_id, service_name);
            CREATE INDEX IF NOT EXISTS idx_endpoint_metrics_time ON endpoint_metrics(time_bucket);
            CREATE INDEX IF NOT EXISTS idx_endpoint_metrics_endpoint ON endpoint_metrics(client_id, service_name, endpoint);

            CREATE OR REPLACE FUNCTION update_updated_at_column()
            RETURNS TRIGGER AS $$
            BEGIN
                NEW.updated_at = CURRENT_TIMESTAMP;
                RETURN NEW;
            END;
            $$ language 'plpgsql';

            DROP TRIGGER IF EXISTS update_endpoint_metrics_updated_at ON endpoint_metrics;
            CREATE TRIGGER update_endpoint_metrics_updated_at
                BEFORE UPDATE ON endpoint_metrics
                FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
        `;

        try {
            await this.query(sql);
            logger.info('PG schema migrations ran successfully');
            console.log('[POSTGRES] Schema migrations ran successfully — endpoint_metrics table is ready');
        } catch (error) {
            console.error(`[POSTGRES] Migration FAILED: ${error.message}`);
            logger.error('PG migration error:', error);
            throw error;
        }
    }


    async query(text, params) {
        const pool = this.getPool()
        const start = Date.now();
        try {
            const result = await pool.query(text, params);
            const duration = Date.now() - start
            logger.debug('Executed query', { text, duration, rows: result.rowCount });
            return result;
        }
        catch (error) {
            logger.error('Query error:', { text, error: error.message });
            throw error;
        }
    }

    async close() {
        if (this.pool) {
            await this.pool.end();
            this.pool = null;
            logger.info("PG pool closed!")
        }
    }
}

export default new PostgresConnection()