import express from 'express';
import { buildPacket } from '../mdc/mdcProtocol.js';
import {
  openSerial,
  send,
  closeSerial
} from '../mdc/serialService.js';

import {
  connectIP,
  sendIP,
  disconnectIP
} from '../mdc/tcpService.js';

const router = express.Router();

/* ================================
   SERIAL (RS-232) APIs
================================ */

// Open serial port
router.post('/serial/connect', (req, res) => {
  try {
    const config = req.body;

    openSerial(config, resp => {
      console.log('SERIAL RESPONSE:', resp);
    });

    res.json({
      status: 'ok',
      message: 'Serial port connected',
      config
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Close serial port
router.post('/serial/disconnect', (_req, res) => {
  closeSerial();
  res.json({ status: 'ok', message: 'Serial port closed' });
});

// Send raw HEX over serial
router.post('/serial/send-hex', (req, res) => {
  try {
    const { hex } = req.body;
    const buffer = Buffer.from(hex.replace(/ /g, ''), 'hex');

    send(buffer);
    res.json({ status: 'ok', sent: hex });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

/* ================================
   IP MDC APIs
================================ */

// Connect via IP
router.post('/ip/connect', (req, res) => {
  const { ip } = req.body;

  connectIP(ip, data => {
    console.log('IP MDC RESPONSE:', data.toString('hex'));
  });

  res.json({
    status: 'ok',
    message: 'Connected via IP',
    ip
  });
});

// Disconnect IP
router.post('/ip/disconnect', (_req, res) => {
  disconnectIP();
  res.json({ status: 'ok', message: 'IP disconnected' });
});

/* ================================
   COMMON MDC COMMAND APIs
================================ */

// Get Volume
router.get('/volume/:displayId', (req, res) => {
  const displayId = Number(req.params.displayId);

  send(buildPacket(0x12, displayId));
  res.json({ status: 'ok', command: 'GET_VOLUME' });
});

// Set Volume
router.post('/volume/:displayId/:value', (req, res) => {
  const displayId = Number(req.params.displayId);
  const value = Number(req.params.value);

  send(buildPacket(0x12, displayId, [value]));
  res.json({
    status: 'ok',
    command: 'SET_VOLUME',
    value
  });
});

// Power ON / OFF
router.post('/power/:displayId/:state', (req, res) => {
  const displayId = Number(req.params.displayId);
  const state = req.params.state === 'on' ? 1 : 0;

  send(buildPacket(0x11, displayId, [state]));
  res.json({
    status: 'ok',
    command: 'POWER',
    state
  });
});

// Input Source
router.post('/input/:displayId/:source', (req, res) => {
  const displayId = Number(req.params.displayId);
  const source = parseInt(req.params.source, 16);

  send(buildPacket(0x14, displayId, [source]));
  res.json({
    status: 'ok',
    command: 'INPUT',
    source
  });
});

// Temperature (GET)
router.get('/temperature/:displayId', (req, res) => {
  const displayId = Number(req.params.displayId);

  send(buildPacket(0x6F, displayId));
  res.json({ status: 'ok', command: 'GET_TEMPERATURE' });
});

export default router;
