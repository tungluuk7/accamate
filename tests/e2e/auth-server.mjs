import { createServer } from 'node:http';

// Middleware verifies the session server-side, outside Playwright's browser routes.
createServer((request, response) => {
  response.setHeader('Access-Control-Allow-Origin', 'http://127.0.0.1:3107');
  response.setHeader('Access-Control-Allow-Headers', request.headers['access-control-request-headers'] ?? '');
  if (request.method === 'OPTIONS' || request.url === '/health') {
    response.writeHead(200).end();
    return;
  }
  if (request.url === '/auth/v1/user' && request.headers.authorization === 'Bearer local-student') {
    response.writeHead(200, { 'Content-Type': 'application/json' });
    response.end(JSON.stringify({ id: 'student', role: 'authenticated' }));
    return;
  }
  response.writeHead(404).end();
}).listen(54329, '127.0.0.1');
