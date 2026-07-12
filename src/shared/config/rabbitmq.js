import amqp from 'amqplib';
import config from './index.js';
import logger from './logger.js';

class RabbitMQConnection {
    constructor() {
        this.connection = null;
        this.channel = null;
        this.isConnecting = false;
    }

    async connect() {
        if (this.channel) {
            return this.channel;
        }

        if (this.isConnecting) {
            await new Promise((resolve) => {
                const checkIntervel = setInterval(() => {
                    if (!this.isConnecting) {
                        clearInterval(checkIntervel);
                        resolve();
                    }
                }, 100)
            }

            )
        }


        try {
            this.isConnecting = true;
            logger.info("Connecting to RabbitMQ: " + config.rabbitmq.url);
            this.connection = await amqp.connect(config.rabbitmq.url);
            this.channel = await this.connection.createChannel();

            // creating key
            const dlqname = `${config.rabbitmq.queue}.dlq`;

            await this.channel.assertQueue(dlqname, {
                durable: true,
            })

            // Normal queue 
            await this.channel.assertQueue(config.rabbitmq.queue, {
                durable: true,
                arguments: {
                    "x-dead-letter-exchange": "",
                    "x-dead-letter-routing-key": dlqname, // it means it can connect with dead letter queue
                }
            })

            logger.info("RabbitMQ channel created and queues asserted");
            this.connection.on("close", () => {
                logger.warn("RabbitMQ connection closed");
                this.channel = null;
                this.connection = null;
            })

            this.connection.on("error", (err) => {
                logger.error("RabbitMQ connection error:", err);
                this.channel = null;
                this.connection = null;
            })
            this.isConnecting = false;
            return this.channel;
        }
        catch (error) {
            console.error("RabbitMQ Error:");
            console.error(error);
            console.error(error.stack);

            throw error;
        }
    }

    getChannel() {
        return this.channel;
    }

    getStatus() {
        if (this.connection && this.channel) {
            return "connected";
        }
        return "disconnected";
    }

    async close() {
        try {
            if (this.channel) {
                await this.channel.close();
                this.channel = null;
                logger.info("RabbitMQ channel closed");
            }
            if (this.connection) {
                await this.connection.close();
                this.connection = null;
                logger.info("RabbitMQ connection closed");
            }
        } catch (error) {
            logger.error("Error closing RabbitMQ connection:", error);
        }

    }

}

export default new RabbitMQConnection(); 