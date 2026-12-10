// Standalone local HTTP + WebSocket room server for Small Magic (zero dependencies, Node.js 18+).
// Serves dist/ on 0.0.0.0:5174 and provides /__rooms for 2-player coop & versus over LAN / Wi-Fi / localhost.
import { createHash } from 'node:crypto';
import { createReadStream, existsSync, statSync } from 'node:fs';
import { createServer } from 'node:http';
import { networkInterfaces } from 'node:os';
import { dirname, extname, join, normalize, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const defaultRoot = existsSync(join(here, 'index.html')) ? here : resolve(here, '..', 'dist');
const root = resolve(process.argv[2] ?? defaultRoot);
const port = Number(process.argv[3] ?? process.env.PORT ?? 5174);
const host = process.env.HOST ?? '0.0.0.0';

const TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.webp': 'image/webp',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.ogg': 'audio/ogg',
  '.m4a': 'audio/mp4',
  '.wasm': 'application/wasm',
  '.glb': 'model/gltf-binary',
  '.fbx': 'application/octet-stream',
  '.tflite': 'application/octet-stream',
  '.task': 'application/octet-stream',
  '.ttf': 'font/ttf',
  '.txt': 'text/plain; charset=utf-8',
  '.md': 'text/plain; charset=utf-8',
};

// ---- Minimal RFC 6455 WebSocket helpers (no external dependencies) ----
const WS_MAGIC = '258EAFA5-E914-47DA-95CA-C5AB0DC85B11';

function encodeFrame(opcode, payloadBuf) {
  const len = payloadBuf.length;
  let header;
  if (len < 126) {
    header = Buffer.allocUnsafe(2);
    header[0] = 0x80 | opcode;
    header[1] = len;
  } else if (len < 65536) {
    header = Buffer.allocUnsafe(4);
    header[0] = 0x80 | opcode;
    header[1] = 126;
    header.writeUInt16BE(len, 2);
  } else {
    header = Buffer.allocUnsafe(10);
    header[0] = 0x80 | opcode;
    header[1] = 127;
    header.writeBigUInt64BE(BigInt(len), 2);
  }
  return Buffer.concat([header, payloadBuf]);
}

function attachWebSocket(socket, onMessage, onClose) {
  let buf = Buffer.alloc(0);
  let fragOp = 0;
  let fragChunks = [];
  let closed = false;

  const sendRaw = (opcode, data) => {
    if (closed || socket.destroyed) return;
    try { socket.write(encodeFrame(opcode, data)); } catch { /* socket gone */ }
  };

  const api = {
    send(obj) { sendRaw(0x1, Buffer.from(JSON.stringify(obj), 'utf8')); },
    close() {
      if (closed) return;
      closed = true;
      sendRaw(0x8, Buffer.alloc(0));
      socket.end();
    },
  };

  socket.on('data', (chunk) => {
    buf = Buffer.concat([buf, chunk]);
    while (buf.length >= 2) {
      const b0 = buf[0];
      const b1 = buf[1];
      const fin = (b0 & 0x80) !== 0;
      const opcode = b0 & 0x0f;
      const masked = (b1 & 0x80) !== 0;
      let len = b1 & 0x7f;
      let off = 2;

      if (len === 126) {
        if (buf.length < 4) return;
        len = buf.readUInt16BE(2);
        off = 4;
      } else if (len === 127) {
        if (buf.length < 10) return;
        const big = buf.readBigUInt64BE(2);
        if (big > 16n * 1024n * 1024n) { api.close(); return; }
        len = Number(big);
        off = 10;
      }

      const maskLen = masked ? 4 : 0;
      if (buf.length < off + maskLen + len) return;

      const payload = Buffer.allocUnsafe(len);
      if (masked) {
        const mask = buf.subarray(off, off + 4);
        const raw = buf.subarray(off + 4, off + 4 + len);
        for (let i = 0; i < len; i++) payload[i] = raw[i] ^ mask[i & 3];
      } else {
        buf.copy(payload, 0, off, off + len);
      }
      buf = buf.subarray(off + maskLen + len);

      if (opcode === 0x8) {
        closed = true;
        socket.end();
        onClose();
        return;
      }
      if (opcode === 0x9) { sendRaw(0xa, payload); continue; }
      if (opcode === 0xa) continue;

      if (opcode === 0x0) {
        if (!fragOp) continue;
        fragChunks.push(payload);
        if (fin) {
          const full = Buffer.concat(fragChunks);
          const op = fragOp;
          fragOp = 0;
          fragChunks = [];
          if (op === 0x1) try { onMessage(JSON.parse(full.toString('utf8'))); } catch { /* ignore */ }
        }
        continue;
      }

      if (!fin) {
        fragOp = opcode;
        fragChunks = [payload];
        continue;
      }

      if (opcode === 0x1) {
        try { onMessage(JSON.parse(payload.toString('utf8'))); } catch { /* ignore */ }
      }
    }
  });

  const finish = () => { if (!closed) { closed = true; onClose(); } };
  socket.on('close', finish);
  socket.on('error', finish);
  return api;
}

// ---- In-memory Room Manager ----
const rooms = new Map();
const ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

function makeCode() {
  for (let n = 0; n < 32; n++) {
    let c = '';
    for (let i = 0; i < 4; i++) c += ALPHABET[(Math.random() * ALPHABET.length) | 0];
    if (!rooms.has(c)) return c;
  }
  return Math.random().toString(36).slice(2, 8).toUpperCase();
}

const serializeRoom = (r) => ({
  code: r.code,
  mode: r.mode,
  max: r.max,
  listed: r.listed,
  data: r.data,
  players: r.players.map((p) => ({ id: p.id, name: p.name })),
});

const serializeSummary = (r) => ({
  code: r.code,
  mode: r.mode,
  max: r.max,
  listed: r.listed,
  data: r.data,
  players: r.players.length,
});

function broadcast(r, payload, exceptId = null) {
  for (const p of r.players) {
    if (exceptId && p.id === exceptId) continue;
    p.ws.send(payload);
  }
}

function leaveRoom(client, code) {
  const r = rooms.get(code);
  if (!r) return;
  const idx = r.players.findIndex((p) => p.id === client.id && p.ws === client.ws);
  if (idx < 0) return;
  r.players.splice(idx, 1);
  if (client.roomCode === code) client.roomCode = null;
  broadcast(r, { k: 'leave', code: r.code, player: { id: client.id, name: client.name }, room: serializeRoom(r) });
  if (r.players.length === 0) r.emptyAt = Date.now();
}

function joinRoom(client, r) {
  if (client.roomCode && client.roomCode !== r.code) leaveRoom(client, client.roomCode);
  const existing = r.players.findIndex((p) => p.id === client.id);
  if (existing >= 0) {
    r.players[existing] = client;
    r.emptyAt = 0;
    client.roomCode = r.code;
    return { joined: true, wasPresent: true };
  }
  if (r.players.length >= r.max) return { joined: false, code: 'room_full' };
  r.players.push(client);
  r.emptyAt = 0;
  client.roomCode = r.code;
  broadcast(r, { k: 'join', code: r.code, player: { id: client.id, name: client.name }, room: serializeRoom(r) }, client.id);
  return { joined: true, wasPresent: false };
}

// Clean up abandoned rooms after 15 s grace (allows lobby -> fight page navigation & F5 reload).
setInterval(() => {
  const now = Date.now();
  for (const [code, r] of rooms) {
    if (r.closed || (r.players.length === 0 && r.emptyAt > 0 && now - r.emptyAt > 15000)) {
      rooms.delete(code);
    }
  }
}, 5000);

// ---- HTTP + WebSocket Server ----
const server = createServer((req, res) => {
  const url = new URL(req.url ?? '/', 'http://localhost');
  if (url.pathname === '/__health') {
    res.writeHead(200, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' });
    res.end(JSON.stringify({ ok: true, now: Date.now(), rooms: rooms.size }));
    return;
  }

  let relPath = decodeURIComponent(url.pathname);
  if (relPath === '/') relPath = '/index.html';
  let file = normalize(join(root, relPath));
  if (!file.startsWith(root)) {
    res.writeHead(403).end();
    return;
  }
  if (existsSync(file) && statSync(file).isDirectory()) file = join(file, 'index.html');
  if (!existsSync(file)) {
    res.writeHead(404).end('not found');
    return;
  }
  const type = TYPES[extname(file).toLowerCase()] ?? 'application/octet-stream';
  res.writeHead(200, { 'Content-Type': type, 'Cache-Control': 'no-store' });
  createReadStream(file).pipe(res);
});

server.on('upgrade', (req, socket) => {
  const url = new URL(req.url ?? '/', 'http://localhost');
  if (url.pathname !== '/__rooms') {
    socket.destroy();
    return;
  }
  const key = req.headers['sec-websocket-key'];
  if (!key) {
    socket.destroy();
    return;
  }
  const accept = createHash('sha1').update(key + WS_MAGIC).digest('base64');
  socket.write(
    'HTTP/1.1 101 Switching Protocols\r\n'
    + 'Upgrade: websocket\r\n'
    + 'Connection: Upgrade\r\n'
    + `Sec-WebSocket-Accept: ${accept}\r\n\r\n`,
  );

  const client = {
    id: Math.random().toString(36).slice(2, 10),
    name: 'Игрок',
    roomCode: null,
    ws: null,
  };

  client.ws = attachWebSocket(
    socket,
    (m) => {
      if (!m || typeof m !== 'object') return;
      const reqId = m.req;

      if (m.k === 'hello') {
        if (m.id) client.id = String(m.id).slice(0, 48);
        if (m.name) client.name = String(m.name).slice(0, 32);
        client.ws.send({ k: 'welcome', id: client.id, name: client.name, now: Date.now() });
        return;
      }

      if (m.k === 'ping') {
        client.ws.send({ k: 'pong', req: reqId, t0: m.t0, serverNow: Date.now() });
        return;
      }

      if (m.k === 'list') {
        const mode = m.mode ?? null;
        const list = [];
        for (const r of rooms.values()) {
          if (r.closed || !r.listed) continue;
          if (mode && r.mode !== mode) continue;
          list.push(serializeSummary(r));
        }
        client.ws.send({ k: 'res', req: reqId, rooms: list });
        return;
      }

      if (m.k === 'create') {
        const opts = m.opts ?? {};
        const code = makeCode();
        const r = {
          code,
          mode: opts.mode ?? 'default',
          max: Math.max(2, Math.min(8, Number(opts.max) || 2)),
          listed: opts.listed !== false,
          data: opts.data ?? {},
          players: [],
          emptyAt: 0,
          closed: false,
        };
        rooms.set(code, r);
        joinRoom(client, r);
        client.ws.send({ k: 'res', req: reqId, room: serializeRoom(r) });
        return;
      }

      if (m.k === 'join') {
        const code = String(m.code ?? '').trim().toUpperCase();
        const r = rooms.get(code);
        if (!r || r.closed || r.data?.closed) {
          client.ws.send({ k: 'err', req: reqId, code: 'not_found' });
          return;
        }
        const resJoin = joinRoom(client, r);
        if (!resJoin.joined) {
          client.ws.send({ k: 'err', req: reqId, code: resJoin.code });
          return;
        }
        client.ws.send({ k: 'res', req: reqId, room: serializeRoom(r) });
        return;
      }

      if (m.k === 'quick') {
        const opts = m.opts ?? {};
        const max = Math.max(2, Math.min(8, Number(opts.max) || 2));
        let found = null;
        for (const r of rooms.values()) {
          if (r.closed || !r.listed || r.mode !== 'quick' || r.max !== max) continue;
          if (r.players.length > 0 && r.players.length < r.max) { found = r; break; }
        }
        if (found) {
          joinRoom(client, found);
          client.ws.send({ k: 'res', req: reqId, room: serializeRoom(found) });
          return;
        }
        const code = makeCode();
        const r = {
          code,
          mode: 'quick',
          max,
          listed: true,
          data: opts.data ?? {},
          players: [],
          emptyAt: 0,
          closed: false,
        };
        rooms.set(code, r);
        joinRoom(client, r);
        client.ws.send({ k: 'res', req: reqId, room: serializeRoom(r) });
        return;
      }

      if (m.k === 'leave') {
        const code = String(m.code ?? client.roomCode ?? '').trim().toUpperCase();
        if (code) leaveRoom(client, code);
        return;
      }

      if (m.k === 'setData') {
        const r = rooms.get(String(m.code ?? client.roomCode ?? '').toUpperCase());
        if (!r) return;
        r.data = m.data ?? {};
        if (r.data?.closed) { r.closed = true; r.listed = false; }
        broadcast(r, { k: 'room', code: r.code, room: serializeRoom(r) });
        return;
      }

      if (m.k === 'setListed') {
        const r = rooms.get(String(m.code ?? client.roomCode ?? '').toUpperCase());
        if (!r) return;
        r.listed = Boolean(m.listed);
        broadcast(r, { k: 'room', code: r.code, room: serializeRoom(r) });
        return;
      }

      if (m.k === 'send') {
        const r = rooms.get(String(m.code ?? client.roomCode ?? '').toUpperCase());
        if (!r) return;
        const packet = { k: 'msg', code: r.code, from: { id: client.id, name: client.name }, msg: m.msg };
        if (m.to) {
          const target = r.players.find((p) => p.id === m.to);
          if (target) target.ws.send(packet);
        } else {
          broadcast(r, packet, client.id);
        }
      }
    },
    () => {
      if (client.roomCode) leaveRoom(client, client.roomCode);
    },
  );
});

server.listen(port, host, () => {
  const ips = [];
  const nets = networkInterfaces();
  for (const list of Object.values(nets)) {
    for (const info of list ?? []) {
      if (info.family === 'IPv4' && !info.internal) ips.push(info.address);
    }
  }
  console.log('');
  console.log('===============================================');
  console.log('  Small Magic - локальный сервер для 2 игроков');
  console.log('===============================================');
  console.log(`  На этом ПК:      http://localhost:${port}/`);
  for (const ip of ips) console.log(`  По Wi-Fi / LAN:  http://${ip}:${port}/`);
  console.log('-----------------------------------------------');
  console.log('  Не закрывайте это окно во время игры.');
  console.log('===============================================');
  console.log('');
});
