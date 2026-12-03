'use strict';

const fs = require('node:fs');
const path = require('node:path');
const { execFile } = require('node:child_process');
const { promisify } = require('node:util');
const config = require('./config');
const store = require('./store');
const { fetchLiveGooglePhotoUri } = require('./enricher');
const { renderMockup } = require('./hydrator');

const execFileAsync = promisify(execFile);

let gitLock = Promise.resolve();

function withGitLock(fn) {
  const next = gitLock.then(fn, fn);
  gitLock = next.catch(() => {});
  return next;
}

function copyDirRecursive(src, dest) {
  fs.mkdirSync(dest, { recursive: true });
  for (const entry of fs.readdirSync(src, { withFileTypes: true })) {
    const srcPath = path.join(src, entry.name);
    const destPath = path.join(dest, entry.name);
    if (entry.isDirectory()) {
      copyDirRecursive(srcPath, destPath);
    } else if (entry.name !== 'index.html') {
      fs.copyFileSync(srcPath, destPath);
    }
  }
}

function ensurePagesScaffold() {
  const docsDir = config.DOCS_DIR;
  fs.mkdirSync(docsDir, { recursive: true });

  // Prevent GitHub Pages Jekyll processing so assets & folders serve directly
  const noJekyllPath = path.join(docsDir, '.nojekyll');
  if (!fs.existsSync(noJekyllPath)) {
    fs.writeFileSync(noJekyllPath, '', 'utf8');
  }

  // Sync static CSS/JS for all 3 templates into docs/static/template-{1,2,3}/
  for (const id of ['1', '2', '3']) {
    const tplSrc = path.join(config.TEMPLATES_DIR, `template-${id}`);
    const tplDest = path.join(docsDir, 'static', `template-${id}`);
    copyDirRecursive(tplSrc, tplDest);
  }

  // Clean root index.html redirecting visitors of root URL to Lovoson Media
  const rootIndex = path.join(docsDir, 'index.html');
  if (!fs.existsSync(rootIndex)) {
    fs.writeFileSync(rootIndex, `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Lovoson Media | Custom Contractor Previews</title>
  <meta http-equiv="refresh" content="0;url=https://www.lovoson.com/">
  <style>
    body{margin:0;min-height:100vh;display:flex;align-items:center;justify-content:center;background:#0f1117;color:#e8e8e8;font-family:Inter,system-ui,sans-serif;text-align:center;padding:24px}
    a{color:#60a5fa;font-weight:700}
  </style>
</head>
<body>
  <div>
    <h1>Lovoson Media</h1>
    <p>Redirecting to <a href="https://www.lovoson.com/">lovoson.com</a>...</p>
  </div>
</body>
</html>
`, 'utf8');
  }
}

async function resolveStaticPhotos(record) {
  const biz = record.business;
  const resolved = {};
  if (biz.useGooglePhotos === false || !Array.isArray(biz.googlePhotos) || !biz.googlePhotos.length) {
    return resolved;
  }

  const maxToResolve = Math.min(biz.googlePhotos.length, 7);
  await Promise.all(
    Array.from({ length: maxToResolve }, async (_, idx) => {
      const photo = biz.googlePhotos[idx];
      if (!photo?.name) return;
      const width = idx === 0 ? 1600 : 900;
      const uri = await fetchLiveGooglePhotoUri(photo.name, width);
      if (uri) {
        if (idx === 0) resolved[`${idx}_hero`] = uri;
        resolved[`${idx}_card`] = uri;
      }
    })
  );
  return resolved;
}

async function runGit(args) {
  return execFileAsync('git', args, {
    cwd: config.ROOT_DIR,
    timeout: 30000
  });
}

function getPagesUrl(slug) {
  // Detect custom CNAME inside docs/ if present
  const cnamePath = path.join(config.DOCS_DIR, 'CNAME');
  if (fs.existsSync(cnamePath)) {
    const domain = fs.readFileSync(cnamePath, 'utf8').trim();
    if (domain) return `https://${domain}/${encodeURIComponent(slug)}/`;
  }
  return `${config.PAGES_BASE_URL}/${encodeURIComponent(slug)}/`;
}

/**
 * Exports a generated contractor site to docs/{slug}/index.html (100% static, zero API keys)
 * and optionally commits + pushes to GitHub Pages (free 24/7 HTTPS hosting).
 */
async function publishSite(slug, { push = true } = {}) {
  const record = store.getMockup(slug);
  if (!record) {
    const err = new Error('Mockup not found');
    err.statusCode = 404;
    throw err;
  }

  ensurePagesScaffold();
  const resolvedPhotoUrls = await resolveStaticPhotos(record);
  const { html, validation } = renderMockup(record, {
    staticExport: true,
    resolvedPhotoUrls
  });

  if (!validation.ok) {
    const err = new Error(`Validation failed: ${validation.issues.join('; ')}`);
    err.statusCode = 422;
    throw err;
  }

  // Strict security assertion: never allow Google API key or local /api/photo paths in static HTML
  if (/AIzaSy|pit-us-|\/api\/photo\//.test(html)) {
    const err = new Error('Static publish safety check failed (API key or local proxy URL detected)');
    err.statusCode = 500;
    throw err;
  }

  const outDir = path.join(config.DOCS_DIR, record.slug);
  fs.mkdirSync(outDir, { recursive: true });
  fs.writeFileSync(path.join(outDir, 'index.html'), html, 'utf8');

  const publishedUrl = getPagesUrl(record.slug);
  let gitResult = { pushed: false, skipped: !push };

  if (push) {
    gitResult = await withGitLock(async () => {
      try {
        await runGit(['add', 'docs']);
        const { stdout: diffStat } = await runGit(['diff', '--cached', '--name-only']);
        if (diffStat.trim()) {
          await runGit(['commit', '-m', `Publish site: ${record.business.businessName} (${record.slug})`]);
        }
        await runGit(['push', 'origin', 'main']);
        return { pushed: true };
      } catch (err) {
        return {
          pushed: false,
          error: (err.stderr || err.message || 'git push failed').trim().slice(0, 300)
        };
      }
    });
  }

  record.publishedUrl = publishedUrl;
  record.publishedAt = new Date().toISOString();
  record.publishState = gitResult.pushed ? 'live' : (push ? 'local_only' : 'staged');
  store.saveMockup(record);

  return {
    ok: true,
    slug: record.slug,
    publishedUrl,
    publishedAt: record.publishedAt,
    resolvedGooglePhotos: Object.keys(resolvedPhotoUrls).length,
    git: gitResult
  };
}

async function unpublishSite(slug, { push = false } = {}) {
  const targetDir = path.join(config.DOCS_DIR, String(slug || '').replace(/[^a-z0-9-]/gi, ''));
  if (!fs.existsSync(targetDir)) return { removed: false };
  fs.rmSync(targetDir, { recursive: true, force: true });
  if (push) {
    await withGitLock(async () => {
      try {
        await runGit(['add', 'docs']);
        const { stdout: diffStat } = await runGit(['diff', '--cached', '--name-only']);
        if (diffStat.trim()) {
          await runGit(['commit', '-m', `Unpublish site: ${slug}`]);
          await runGit(['push', 'origin', 'main']);
        }
      } catch {
        // Non-fatal
      }
    });
  }
  return { removed: true };
}

module.exports = {
  ensurePagesScaffold,
  publishSite,
  unpublishSite,
  getPagesUrl
};
