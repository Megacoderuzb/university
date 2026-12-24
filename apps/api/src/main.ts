import 'reflect-metadata';
import { config, isProd } from './config.js';
import { createApp } from './create-app.js';

const app = await createApp();
// Kompyuterda API tarmoqqa ochilmaydi, konteynerda esa tashqaridan ko'rinishi shart
await app.listen(config.PORT, isProd ? '0.0.0.0' : 'localhost');
console.log(`API: http://localhost:${config.PORT}/v1`);
