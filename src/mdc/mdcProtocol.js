export function checksum(bytes) {
  let sum = 0;
  for (let i = 1; i < bytes.length - 1; i++) {
    sum += bytes[i];
  }
  return sum & 0xff;
}

export function buildPacket(cmd, displayId, data = []) {
  const packet = [
    0xaa,
    cmd,
    displayId,
    data.length,
    ...data,
    0x00
  ];

  packet[packet.length - 1] = checksum(packet);
  return Buffer.from(packet);
}

export function parseResponse(buffer) {
  return {
    header: buffer[0],
    command: buffer[1],
    displayId: buffer[2],
    length: buffer[3],
    data: [...buffer.slice(4, 4 + buffer[3])],
    checksum: buffer[buffer.length - 1]
  };
}
