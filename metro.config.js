const { getDefaultConfig } = require('expo/metro-config');
const https = require('https');

const config = getDefaultConfig(__dirname);

const API_HOST = 'agristaff.olexto.com';
const PROXY_PREFIX = '/agri-api';

function proxyAgriApi(req, res) {
  const incomingUrl = req.url || '';
  const targetPath = `/api${incomingUrl.slice(PROXY_PREFIX.length)}`;

  const headers = { ...req.headers };
  headers.host = API_HOST;
  delete headers.origin;
  delete headers.referer;
  delete headers.connection;

  const proxyReq = https.request(
    {
      hostname: API_HOST,
      port: 443,
      path: targetPath,
      method: req.method,
      headers,
    },
    (proxyRes) => {
      res.writeHead(proxyRes.statusCode || 502, proxyRes.headers);
      proxyRes.pipe(res);
    },
  );

  proxyReq.on('error', () => {
    if (!res.headersSent) {
      res.statusCode = 502;
      res.setHeader('Content-Type', 'application/json');
      res.end(JSON.stringify({ status: 'error', message: 'API proxy failed' }));
    }
  });

  req.pipe(proxyReq);
}

config.server = {
  ...(config.server || {}),
  enhanceMiddleware: (middleware) => {
    return (req, res, next) => {
      if (req.url && req.url.startsWith(PROXY_PREFIX)) {
        proxyAgriApi(req, res);
        return;
      }
      return middleware(req, res, next);
    };
  },
};

module.exports = config;
