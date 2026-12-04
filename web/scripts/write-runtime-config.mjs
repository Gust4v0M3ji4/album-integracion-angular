import { writeFile } from 'node:fs/promises';

const apiUrl = process.env.API_URL || 'http://localhost:3101/api';
const contents = `window.__ALBUM_API_URL__ = ${JSON.stringify(apiUrl)};\n`;
await writeFile(new URL('../public/api-config.js', import.meta.url), contents, 'utf8');
console.log(`Angular build configured for ${apiUrl}`);
