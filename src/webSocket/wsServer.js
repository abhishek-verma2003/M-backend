import WebSocket from 'ws';
import { buildPacket } from '../mdc/mdcProtocol.js';
import { openSerial, send, closeSerial } from '../mdc/serialService.js';

export function startWSServer(httpServer) {
  const wss = new WebSocket.Server({ server: httpServer });

  wss.on('connection', ws => {
    ws.send(JSON.stringify({ type: 'CONNECTED' }));

    ws.on('message', msg => {
      const data = JSON.parse(msg.toString());

      switch (data.type) {

        case 'SERIAL_CONNECT':
          openSerial(data.config, resp =>
            ws.send(JSON.stringify({ type: 'SERIAL_DATA', resp }))
          );
          ws.send(JSON.stringify({ type: 'SERIAL_OPENED' }));
          break;

        case 'SEND_HEX':
          send(Buffer.from(data.hex.replace(/ /g, ''), 'hex'));
          break;

        case 'GET_VOLUME':
          send(buildPacket(0x12, data.displayId ?? 1));
          break;

        case 'SET_VOLUME':
          send(buildPacket(0x12, data.displayId ?? 1, [data.value]));
          break;

        case 'SERIAL_CLOSE':
          closeSerial();
          ws.send(JSON.stringify({ type: 'SERIAL_CLOSED' }));
          break;
      }
    });
  });
}
