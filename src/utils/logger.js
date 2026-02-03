import fs from 'fs';

const stream = fs.createWriteStream('logs/mdc.log', { flags: 'a' });

export function log(data) {
  stream.write(`${new Date().toISOString()} ${data}\n`);
}
