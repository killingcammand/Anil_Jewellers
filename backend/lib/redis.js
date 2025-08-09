import Redis from "ioredis";

const redis = new Redis({
  host: process.env.UPSTASH_REDIS_REST_URL,
  port: 6379,
  password: process.env.UPSTASH_REDIS_REST_TOKEN,
  tls: {}  // required for secure Upstash connection
});

export default redis;
