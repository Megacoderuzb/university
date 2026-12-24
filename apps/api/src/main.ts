import 'reflect-metadata';
import { config } from './config.js';
import { createApp } from './create-app.js';

const app = await createApp();
await app.listen(config.PORT, '0.0.0.0');
console.log(`API: http://localhost:${config.PORT}/v1`);
