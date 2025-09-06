const TEXT_ENCODER = new TextEncoder();
const TEXT_DECODER = new TextDecoder();
const VERSION = 0x01;
const MAGIC_BYTES = new Uint8Array([0x51, 0x52, 0x43, 0x48]); // "QRCH"

export const chunkData = (
  data: Uint8Array,
  numChunks: number
): Uint8Array[] => {
  const chunks: Uint8Array[] = [];
  const chunkSize = Math.ceil(data.length / numChunks);

  for (let i = 0; i < numChunks; i++) {
    const start = i * chunkSize;
    const end = Math.min(start + chunkSize, data.length);
    chunks.push(data.slice(start, end));
  }

  return chunks;
};

export const createQRPayload = (
  chunk: Uint8Array,
  chunkIndex: number,
  totalChunks: number,
  sessionId: string
): Uint8Array => {
  // Header = 4 (magic) + 1 (version) + 4 (sessionId) + 2 (index) + 2 (total) = 13 bytes
  const header = new Uint8Array(13);

  header.set(MAGIC_BYTES, 0);

  header[4] = VERSION;

  header.set(TEXT_ENCODER.encode(sessionId), 5);

  header[9] = (chunkIndex >> 8) & 0xff;
  header[10] = chunkIndex & 0xff;

  header[11] = (totalChunks >> 8) & 0xff;
  header[12] = totalChunks & 0xff;

  const payload = new Uint8Array(header.length + chunk.length);
  payload.set(header, 0);
  payload.set(chunk, header.length);

  return payload;
};

export const generateSessionId = (): string => {
  // Collision probability is very low for typical use cases (1,679,616 possible combinations)
  return Math.random()
    .toString(36)
    .substring(2, 6)
    .substring(0, 4)
    .toUpperCase();
};

export const validateAndParseQRBytes = (qrBytes: Uint8Array) => {
  if (qrBytes.length < 13) throw new Error('Too short for header');

  for (let i = 0; i < 4; i++) {
    if (qrBytes[i] !== MAGIC_BYTES[i]) throw new Error('Invalid magic bytes');
  }

  if (qrBytes[4] !== VERSION) throw new Error('Unsupported version');

  const sessionId = uint8ArrayToString(qrBytes.slice(5, 9));
  const index = (qrBytes[9] << 8) | qrBytes[10];
  const total = (qrBytes[11] << 8) | qrBytes[12];
  const chunk = qrBytes.slice(13);

  return { sessionId, index, total, chunk };
};

export const uint8ArrayToString = (data: Uint8Array): string => {
  console.log('Decoding data of length: ' + data);
  return TEXT_DECODER.decode(Uint8Array.from(data));
};
