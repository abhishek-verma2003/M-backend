import net from 'net';

let client = null;

export function connectIP(ip, onData) {
  client = new net.Socket();
  client.connect(1515, ip);

  client.on('data', onData);
  client.on('error', err => console.error(err));
}

export function sendIP(buffer) {
  client?.write(buffer);
}

export function disconnectIP() {
  client?.end();
}
