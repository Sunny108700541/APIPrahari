import pg from "pg";
import config from "./index.js";
import logger from "./logger.js";

const { Pool } = pg;

class PostgresConnection{
    constructor(){
        this.pool=null;
    }

    getPool(){
        if(!this.pool){
            this.pool=new Pool({
        host:process.env.PG_HOST || 'localhost',
        port:parseInt(process.env.PG_PORT || '5432',10),
        database:process.env.PG_DATABASE || 'api_monitoring',
        user:process.env.PG_USER || 'postgres',
        password:process.env.PG_PASSWORD || 'password',
        max:20, // maximum number of clients in the pool
        idleTimeoutMillis:30000, // close idle clients after 30 secondsq
        connectionTimeoutMillis:2000, // return an error after 2 seconds if connection could not be established
            })
        
            this.pool.on("error",err=>{
                logger.error("Unexpected error on idle PostgreSQL client:", err);

            })
            logger.info("  PG Pool created");
            return this.pool;
        }
        
        
        
    }

    async testConnection(){
        try{
            const pool=this.getPool();
            const client =await pool.connect();
            const result =await client.query("SELECT NOW()");
            client.release();
            logger.info(`PG connected at ${result.rows[0].now}`);

        }
        catch(error){
            logger.error("Error testing PostgreSQL connection:", error);
            throw error;
        }
    }

    async query(text,params){
        const pool=this.getPool();
        const start=Date.now();
        try{
            const result=await pool.query(text,params);
            const duration=Date.now()-start;
            logger.debug(`Executed query: ${text} with params: ${params} in ${duration}ms`);
            return result;
        }catch(error){

        }

    }


    async close(){
        if(this.pool){
            await this.pool.end();
            this.pool=null;
            logger.info("PG Pool closed");
        }
    }
  
    
}

export default new PostgresConnection();