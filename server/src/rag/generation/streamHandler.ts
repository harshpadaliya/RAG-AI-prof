import { Response } from 'express';

export function initSSE(res: Response) {
  res.writeHead(200, {
    'Content-Type': 'text/event-stream',
    'Cache-Control': 'no-cache',
    Connection: 'keep-alive',
    'X-Accel-Buffering': 'no',
  });
}

export function sendSSEToken(res: Response, token: string) {
  // Format compatible with Vercel AI SDK
  res.write(`0:${JSON.stringify(token)}\n`);
}

export function sendSSEData(res: Response, event: string, data: any) {
  res.write(`event: ${event}\ndata: ${JSON.stringify(data)}\n\n`);
}

export function endSSE(res: Response) {
  // Vercel AI SDK finish message
  res.write(`d:{"finishReason":"stop"}\n`);
  res.end();
}
