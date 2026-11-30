import { createHash } from 'node:crypto';
import { copyFile, readFile, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';

const origem = resolve(process.cwd(), 'src/index.js');
const destino = resolve(process.cwd(), 'docs/index.js');
const manifesto = resolve(process.cwd(), 'docs/manifest.json');

await copyFile(origem, destino);

const codigo = await readFile(destino);
const hash = createHash('sha256').update(codigo).digest('hex');
const config = JSON.parse(await readFile(manifesto, 'utf8'));

config.hash = hash;
await writeFile(manifesto, `${JSON.stringify(config, null, 2)}\n`);
