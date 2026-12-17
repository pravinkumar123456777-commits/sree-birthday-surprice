import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import dotenv from 'dotenv';
import fs from 'node:fs';
import path from 'node:path';
import { sendWishEmail } from './server/wishEmailService.js';

dotenv.config();

const VIRTUAL_MODULE_ID = 'virtual:asset-manifest';
const RESOLVED_VIRTUAL_MODULE_ID = '\0' + VIRTUAL_MODULE_ID;

const MIME_TYPES = {
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.gif': 'image/gif',
  '.svg': 'image/svg+xml',
  '.mpeg': 'audio/mpeg',
  '.mp3': 'audio/mpeg',
  '.wav': 'audio/wav',
  '.ogg': 'audio/ogg',
  '.m4a': 'audio/mp4',
  '.mp4': 'video/mp4',
  '.webm': 'video/webm',
  '.mov': 'video/quicktime',
};

function scanDirectory(dir, baseUrlPrefix = '/assets') {
  const results = [];
  if (!fs.existsSync(dir)) return results;

  const entries = fs.readdirSync(dir, { withFileTypes: true });
  for (const entry of entries) {
    const fullPath = path.join(dir, entry.name);
    const relUrl = `${baseUrlPrefix}/${entry.name}`;
    if (entry.isDirectory()) {
      results.push(...scanDirectory(fullPath, relUrl));
    } else if (entry.isFile()) {
      // Ignore README/keep files when listing media assets
      if (!entry.name.startsWith('.') && !entry.name.toLowerCase().endsWith('.txt') && !entry.name.toLowerCase().endsWith('.md')) {
        results.push({
          name: entry.name,
          url: relUrl,
          ext: path.extname(entry.name).toLowerCase(),
        });
      }
    }
  }
  return results;
}

function buildManifest(rootDir) {
  const publicAssetsDir = path.join(rootDir, 'public', 'assets');
  const rootAssetsDir = path.join(rootDir, 'assets');

  const publicFiles = scanDirectory(publicAssetsDir, '/assets');
  const rootFiles = scanDirectory(rootAssetsDir, '/assets');

  // Merge without duplicates (public/assets takes precedence)
  const seen = new Set(publicFiles.map((f) => f.url.toLowerCase()));
  const allFiles = [...publicFiles];
  for (const f of rootFiles) {
    if (!seen.has(f.url.toLowerCase())) {
      seen.add(f.url.toLowerCase());
      allFiles.push(f);
    }
  }

  return {
    files: allFiles,
    urls: allFiles.map((f) => f.url),
  };
}

function copyDirIfExists(src, dest) {
  if (!fs.existsSync(src)) return;
  fs.mkdirSync(dest, { recursive: true });
  for (const entry of fs.readdirSync(src, { withFileTypes: true })) {
    const srcPath = path.join(src, entry.name);
    const destPath = path.join(dest, entry.name);
    if (entry.isDirectory()) {
      copyDirIfExists(srcPath, destPath);
    } else if (entry.isFile() && !fs.existsSync(destPath)) {
      fs.copyFileSync(srcPath, destPath);
    }
  }
}

function attachWishMiddleware(server) {
  server.middlewares.use('/api/send-wish', (req, res) => {
    if (req.method !== 'POST') {
      res.statusCode = 405;
      res.setHeader('Content-Type', 'application/json');
      res.end(JSON.stringify({ ok: false, error: 'Method not allowed' }));
      return;
    }
    let raw = '';
    req.on('data', (chunk) => {
      raw += chunk;
      if (raw.length > 32768) req.destroy();
    });
    req.on('end', async () => {
      dotenv.config({ override: true });
      let body = {};
      try {
        body = raw ? JSON.parse(raw) : {};
      } catch {
        body = {};
      }
      const result = await sendWishEmail({
        wishText: body.wishText,
        submittedAt: body.submittedAt,
      });
      res.statusCode = result.status;
      res.setHeader('Content-Type', 'application/json');
      res.end(JSON.stringify(result));
    });
  });
}

function localAssetsPlugin() {
  let rootDir = process.cwd();
  let outDir = 'dist';

  return {
    name: 'local-assets-manifest',
    configResolved(config) {
      rootDir = config.root;
      outDir = config.build.outDir || 'dist';
    },
    resolveId(id) {
      if (id === VIRTUAL_MODULE_ID) {
        return RESOLVED_VIRTUAL_MODULE_ID;
      }
    },
    load(id) {
      if (id === RESOLVED_VIRTUAL_MODULE_ID) {
        const manifest = buildManifest(rootDir);
        return `export default ${JSON.stringify(manifest)};`;
      }
    },
    configureServer(server) {
      attachWishMiddleware(server);

      // Serve files from root /assets if they aren't already in public/assets
      server.middlewares.use('/assets', (req, res, next) => {
        const reqPath = (req.url || '/').split('?')[0];
        const safeRel = path.normalize(decodeURIComponent(reqPath)).replace(/^(\.\.[/\\])+/, '');
        const publicCandidate = path.join(rootDir, 'public', 'assets', safeRel);
        const rootCandidate = path.join(rootDir, 'assets', safeRel);

        if (fs.existsSync(publicCandidate) && fs.statSync(publicCandidate).isFile()) {
          return next();
        }
        if (fs.existsSync(rootCandidate) && fs.statSync(rootCandidate).isFile()) {
          const ext = path.extname(rootCandidate).toLowerCase();
          res.setHeader('Content-Type', MIME_TYPES[ext] || 'application/octet-stream');
          fs.createReadStream(rootCandidate).pipe(res);
          return;
        }
        return next();
      });
    },
    configurePreviewServer(server) {
      attachWishMiddleware(server);
    },
    closeBundle() {
      const rootAssetsDir = path.join(rootDir, 'assets');
      const distAssetsDir = path.resolve(rootDir, outDir, 'assets');
      copyDirIfExists(rootAssetsDir, distAssetsDir);
    },
  };
}

export default defineConfig({
  plugins: [react(), localAssetsPlugin()],
});
