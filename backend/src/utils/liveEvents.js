const clients = new Set();
const clientsByIp = new Map();
const MAX_CLIENTS_PER_IP = 8;

export function sseHandler(req, res) {
  const ip = req.ip || req.socket?.remoteAddress || 'unknown';
  const current = clientsByIp.get(ip) || 0;
  if (current >= MAX_CLIENTS_PER_IP) {
    res.status(429).json({
      success: false,
      message: 'Too many live event connections from this IP.',
    });
    return;
  }

  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache, no-transform');
  res.setHeader('Connection', 'keep-alive');
  res.setHeader('X-Accel-Buffering', 'no');
  if (typeof res.flushHeaders === 'function') {
    res.flushHeaders();
  }

  res.write(`data: ${JSON.stringify({ type: 'connected', ts: Date.now() })}\n\n`);
  clients.add(res);
  clientsByIp.set(ip, current + 1);

  let cleaned = false;
  const cleanup = () => {
    if (cleaned) return;
    cleaned = true;
    clearInterval(heartbeat);
    clients.delete(res);
    const remaining = (clientsByIp.get(ip) || 1) - 1;
    if (remaining <= 0) {
      clientsByIp.delete(ip);
    } else {
      clientsByIp.set(ip, remaining);
    }
  };

  const heartbeat = setInterval(() => {
    if (res.writableEnded || res.destroyed) {
      cleanup();
      return;
    }
    try {
      res.write(': ping\n\n');
    } catch {
      cleanup();
    }
  }, 25000);

  req.on('close', cleanup);
  req.on('aborted', cleanup);
  res.on('close', cleanup);
  res.on('error', cleanup);
}

export function broadcastContentUpdate(type, extra = {}) {
  const payload = JSON.stringify({ type, ...extra, ts: Date.now() });
  const message = `data: ${payload}\n\n`;
  for (const res of clients) {
    if (res.writableEnded || res.destroyed) {
      clients.delete(res);
      continue;
    }
    try {
      res.write(message);
    } catch {
      clients.delete(res);
    }
  }
}
