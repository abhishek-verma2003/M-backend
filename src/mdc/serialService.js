import { SerialPort } from 'serialport';
import { parseResponse } from './mdcProtocol.js';

let port = null;

export function openSerial(config, onData) {
  port = new SerialPort({
    path: config.port,
    baudRate: config.baudRate,
    parity: config.parity,
    stopBits: config.stopBits,
    dataBits: 8
  });

  port.on('data', data => {
    onData(parseResponse(data));
  });

  port.on('error', err => {
    console.error('Serial error:', err.message);
  });
}

export function send(buffer) {
  if (!port || !port.isOpen) {
    throw new Error('Serial port not open');
  }
  port.write(buffer);
}

export function closeSerial() {
  if (port?.isOpen) port.close();
}
