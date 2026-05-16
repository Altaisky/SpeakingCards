const http = require('http');
const fs = require('fs');
const path = require('path');
const os = require('os');

const PORT = 3000;

const MIME = {
    '.html': 'text/html; charset=utf-8',
    '.js': 'text/javascript; charset=utf-8',
    '.css': 'text/css; charset=utf-8',
    '.webm': 'audio/webm',
    '.wav': 'audio/wav',
    '.json': 'application/json',
};

let desktopSSE = null;

function broadcast(type) {
    if (desktopSSE) {
        desktopSSE.write(`data: ${JSON.stringify({ type })}\n\n`);
    }
}

function getLocalIPs() {
    const ips = [];
    for (const ifaces of Object.values(os.networkInterfaces())) {
        for (const iface of ifaces) {
            if (iface.family === 'IPv4' && !iface.internal) ips.push(iface.address);
        }
    }
    return ips;
}

const server = http.createServer(async (req, res) => {
    const url = new URL(req.url, `http://localhost:${PORT}`);

    if (url.pathname === '/api/events') {
        res.writeHead(200, {
            'Content-Type': 'text/event-stream',
            'Cache-Control': 'no-cache',
            'Connection': 'keep-alive',
        });
        res.write('data: {"type":"connected"}\n\n');
        desktopSSE = res;
        req.on('close', () => { desktopSSE = null; });
        return;
    }

    if (url.pathname === '/api/merge' && req.method === 'POST') {
        broadcast('merge');
        res.writeHead(200, { 'Content-Type': 'text/plain' });
        res.end('ok');
        return;
    }

    if (url.pathname === '/api/reset' && req.method === 'POST') {
        broadcast('reset');
        res.writeHead(200, { 'Content-Type': 'text/plain' });
        res.end('ok');
        return;
    }

    let filePath;
    if (url.pathname === '/' || url.pathname === '/index.html') {
        filePath = path.join(__dirname, 'index.html');
    } else if (url.pathname === '/remote') {
        filePath = path.join(__dirname, 'remote.html');
    } else {
        filePath = path.join(__dirname, decodeURIComponent(url.pathname));
    }

    const ext = path.extname(filePath);
    const contentType = MIME[ext] || 'application/octet-stream';

    try {
        const data = await fs.promises.readFile(filePath);
        res.writeHead(200, { 'Content-Type': contentType });
        res.end(data);
    } catch (e) {
        res.writeHead(404);
        res.end('Not found');
    }
});

server.listen(PORT, '0.0.0.0', () => {
    const ips = getLocalIPs();
    console.log('Desktop:  http://localhost:' + PORT);
    ips.forEach(ip => console.log('Phone:    http://' + ip + ':' + PORT + '/remote'));
});
