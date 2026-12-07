import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const SITE_DIR = path.resolve(__dirname, '..');
const REPO_ROOT = path.resolve(SITE_DIR, '..');
const PUBLIC_CONTENT_DIR = path.join(SITE_DIR, 'public', 'content');
const GENERATED_DIR = path.join(SITE_DIR, 'src', 'generated');

const IGNORED_NAMES = new Set([
  '.git',
  '.github',
  '.vscode',
  '.obsidian',
  'site',
  'documents',
  'node_modules',
  '.gitignore',
  'LICENSE',
  'LICENSE.md',
]);

const ASSET_EXTENSIONS = new Set([
  '.png',
  '.jpg',
  '.jpeg',
  '.gif',
  '.svg',
  '.webp',
  '.bmp',
]);

const NOTE_EXTENSIONS = new Set(['.md', '.markdown', '.pdf']);

function toPosix(p) {
  return p.split(path.sep).join('/');
}

function encodeRelUrl(relPosix) {
  return (
    'content/' +
    relPosix
      .split('/')
      .map((seg) => encodeURIComponent(seg))
      .join('/')
  );
}

function formatBytes(bytes) {
  if (bytes < 1024) return `${bytes} B`;
  const kb = bytes / 1024;
  if (kb < 1024) return `${kb.toFixed(1)} KB`;
  return `${(kb / 1024).toFixed(2)} MB`;
}

function getGitModifiedTime(relPosix, fallbackMs) {
  try {
    const out = execFileSync(
      'git',
      ['-C', REPO_ROOT, 'log', '-1', '--format=%cI', '--', relPosix],
      { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }
    ).trim();
    if (out) return out;
  } catch {
    // Ignore git lookup failures and fall back to filesystem mtime
  }
  return new Date(fallbackMs).toISOString();
}

function parseFrontmatter(raw) {
  const match = raw.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?/);
  if (!match) {
    return { meta: {}, body: raw };
  }
  const meta = {};
  const lines = match[1].split(/\r?\n/);
  for (const line of lines) {
    const kv = line.match(/^([A-Za-z0-9_-]+)\s*:\s*(.*)$/);
    if (!kv) continue;
    const key = kv[1].trim();
    let val = kv[2].trim();
    if (
      (val.startsWith('"') && val.endsWith('"')) ||
      (val.startsWith("'") && val.endsWith("'"))
    ) {
      val = val.slice(1, -1);
    }
    if (val.startsWith('[') && val.endsWith(']')) {
      meta[key] = val
        .slice(1, -1)
        .split(',')
        .map((s) => s.trim().replace(/^['"]|['"]$/g, ''))
        .filter(Boolean);
    } else {
      meta[key] = val;
    }
  }
  return { meta, body: raw.slice(match[0].length) };
}

function slugifyHeading(text) {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^\p{L}\p{N}\s-]/gu, '')
    .replace(/\s+/g, '-');
}

function extractHeadings(markdown) {
  const headings = [];
  const lines = markdown.split(/\r?\n/);
  let inFence = false;
  for (const line of lines) {
    if (/^```/.test(line.trim())) {
      inFence = !inFence;
      continue;
    }
    if (inFence) continue;
    const m = line.match(/^(#{1,3})\s+(.+?)\s*#*\s*$/);
    if (m) {
      const depth = m[1].length;
      const text = m[2].replace(/[`*_~]/g, '').trim();
      headings.push({
        depth,
        text,
        id: slugifyHeading(text),
      });
    }
  }
  return headings;
}

function extractSummary(markdown) {
  const lines = markdown.split(/\r?\n/);
  let inFence = false;
  const collected = [];
  for (const line of lines) {
    const trimmed = line.trim();
    if (/^```/.test(trimmed)) {
      inFence = !inFence;
      continue;
    }
    if (inFence || !trimmed) continue;
    if (/^#{1,6}\s/.test(trimmed)) continue;
    if (/^[-*_]{3,}$/.test(trimmed)) continue;
    if (/^!\[/.test(trimmed) || /^!\[\[/.test(trimmed)) continue;
    if (/^\$\$/.test(trimmed)) continue;
    const cleaned = trimmed
      .replace(/!\[[^\]]*\]\([^)]*\)/g, '')
      .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
      .replace(/\$([^$]+)\$/g, '$1')
      .replace(/[`*_>#~]/g, '')
      .trim();
    if (cleaned.length > 8) {
      collected.push(cleaned);
      if (collected.join(' ').length >= 120) break;
    }
  }
  const text = collected.join(' ');
  return text.length > 130 ? `${text.slice(0, 128)}…` : text;
}

function makeNoteId(relPosix) {
  return relPosix
    .replace(/\.[^.]+$/, '')
    .replace(/[\\/]+/g, '__')
    .replace(/\s+/g, '-');
}

function walkRepo(dir, relBase = '', out = { notes: [], assets: [] }) {
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  for (const entry of entries) {
    if (entry.name.startsWith('.') || IGNORED_NAMES.has(entry.name)) {
      continue;
    }
    const fullPath = path.join(dir, entry.name);
    const relPosix = relBase ? `${relBase}/${entry.name}` : entry.name;

    if (entry.isDirectory()) {
      walkRepo(fullPath, relPosix, out);
    } else if (entry.isFile()) {
      const ext = path.extname(entry.name).toLowerCase();
      if (relBase === '' && entry.name.toLowerCase() === 'readme.md') {
        continue;
      }
      if (NOTE_EXTENSIONS.has(ext)) {
        out.notes.push({ fullPath, relPosix, ext, name: entry.name });
      } else if (ASSET_EXTENSIONS.has(ext)) {
        out.assets.push({ fullPath, relPosix, ext, name: entry.name });
      }
    }
  }
  return out;
}

function resolveObsidianAndRelativePaths(markdown, noteRelPosix, assetLookup, noteLookup) {
  const noteDir = path.posix.dirname(noteRelPosix);

  // Convert Obsidian image embeds: ![[path/to/img.png|300]] or ![[img.png]]
  let processed = markdown.replace(/!\[\[([^\]|]+)(?:\|([^\]]+))?\]\]/g, (_, targetRaw, alias) => {
    const target = targetRaw.trim();
    const resolved =
      resolveAssetPath(target, noteDir, assetLookup) || encodeRelUrl(toPosix(path.posix.join(noteDir === '.' ? '' : noteDir, target)));
    const altText = alias && !/^\d+$/.test(alias.trim()) ? alias.trim() : path.posix.basename(target);
    const widthHint = alias && /^\d+$/.test(alias.trim()) ? ` "width=${alias.trim()}"` : '';
    return `![${altText}](${resolved}${widthHint})`;
  });

  // Convert standard relative markdown images ![](path.png) -> content/...
  processed = processed.replace(/!\[([^\]]*)\]\(([^)\s]+)(?:\s+"([^"]*)")?\)/g, (full, alt, href, title) => {
    if (/^(https?:|data:|content\/)/i.test(href)) return full;
    const decodedHref = decodeURIComponent(href);
    const resolved = resolveAssetPath(decodedHref, noteDir, assetLookup);
    if (!resolved) return full;
    const titlePart = title ? ` "${title}"` : '';
    return `![${alt}](${resolved}${titlePart})`;
  });

  // Convert Obsidian wiki-links [[Note Name]] or [[Note Name|Display]]
  processed = processed.replace(/\[\[([^\]|]+)(?:\|([^\]]+))?\]\]/g, (_, targetRaw, alias) => {
    const target = targetRaw.trim();
    const display = alias ? alias.trim() : target;
    const noteMatch = noteLookup.get(target) || noteLookup.get(target.replace(/\.md$/i, ''));
    if (noteMatch) {
      return `[${display}](#/note/${encodeURIComponent(noteMatch.id)})`;
    }
    return display;
  });

  return processed;
}

function resolveAssetPath(target, noteDir, assetLookup) {
  const cleanTarget = toPosix(target).replace(/^\.\//, '');
  const candidateFromDir = noteDir === '.' ? cleanTarget : path.posix.normalize(`${noteDir}/${cleanTarget}`);
  if (assetLookup.byRel.has(candidateFromDir)) {
    return encodeRelUrl(candidateFromDir);
  }
  if (assetLookup.byRel.has(cleanTarget)) {
    return encodeRelUrl(cleanTarget);
  }
  const baseName = path.posix.basename(cleanTarget);
  const byBase = assetLookup.byBase.get(baseName);
  if (byBase && byBase.length > 0) {
    return encodeRelUrl(byBase[0]);
  }
  return null;
}

function main() {
  fs.rmSync(PUBLIC_CONTENT_DIR, { recursive: true, force: true });
  fs.mkdirSync(PUBLIC_CONTENT_DIR, { recursive: true });
  fs.mkdirSync(GENERATED_DIR, { recursive: true });

  const { notes, assets } = walkRepo(REPO_ROOT);

  // Copy assets first and build lookup tables
  const assetLookup = {
    byRel: new Set(),
    byBase: new Map(),
  };

  for (const asset of assets) {
    const dest = path.join(PUBLIC_CONTENT_DIR, asset.relPosix);
    fs.mkdirSync(path.dirname(dest), { recursive: true });
    fs.copyFileSync(asset.fullPath, dest);
    assetLookup.byRel.add(asset.relPosix);
    const list = assetLookup.byBase.get(asset.name) || [];
    list.push(asset.relPosix);
    assetLookup.byBase.set(asset.name, list);
  }

  // First pass: assign IDs so wiki-links can resolve
  const noteLookup = new Map();
  for (const note of notes) {
    const id = makeNoteId(note.relPosix);
    const stem = path.posix.basename(note.relPosix, note.ext);
    note.id = id;
    noteLookup.set(stem, note);
    noteLookup.set(note.relPosix, note);
  }

  const items = [];
  for (const note of notes) {
    const stats = fs.statSync(note.fullPath);
    const parts = note.relPosix.split('/');
    const course = parts.length > 1 ? parts[0] : '随笔与杂记';
    const subParts = parts.length > 2 ? parts.slice(1, -1) : [];
    const folderPath = subParts.join('/');
    const updatedAt = getGitModifiedTime(note.relPosix, stats.mtimeMs);
    const githubUrl = `https://github.com/Chisato-reco/notes_for_wlkt/blob/main/${note.relPosix
      .split('/')
      .map(encodeURIComponent)
      .join('/')}`;

    if (note.ext === '.pdf') {
      const dest = path.join(PUBLIC_CONTENT_DIR, note.relPosix);
      fs.mkdirSync(path.dirname(dest), { recursive: true });
      fs.copyFileSync(note.fullPath, dest);

      items.push({
        id: note.id,
        title: path.posix.basename(note.relPosix, note.ext),
        type: 'pdf',
        course,
        folderPath,
        relPath: note.relPosix,
        contentUrl: encodeRelUrl(note.relPosix),
        githubUrl,
        updatedAt,
        sizeBytes: stats.size,
        sizeFormatted: formatBytes(stats.size),
        readingMinutes: null,
        summary: `${course}${folderPath ? ` / ${folderPath}` : ''} · PDF 讲义与复习资料（${formatBytes(stats.size)}）`,
        tags: ['PDF'],
        headings: [],
        order: 999,
      });
    } else {
      const raw = fs.readFileSync(note.fullPath, 'utf8');
      const { meta, body } = parseFrontmatter(raw);
      const processedMd = resolveObsidianAndRelativePaths(body, note.relPosix, assetLookup, noteLookup);

      const dest = path.join(PUBLIC_CONTENT_DIR, note.relPosix);
      fs.mkdirSync(path.dirname(dest), { recursive: true });
      fs.writeFileSync(dest, processedMd, 'utf8');

      const headings = extractHeadings(processedMd);
      const firstH1 = headings.find((h) => h.depth === 1)?.text;
      const title = meta.title || firstH1 || path.posix.basename(note.relPosix, note.ext);
      const summary = meta.summary || extractSummary(processedMd) || `${course}课程学习笔记`;
      const charCount = processedMd.replace(/\s+/g, '').length;
      const readingMinutes = Math.max(1, Math.round(charCount / 450));
      const tags = Array.isArray(meta.tags)
        ? meta.tags
        : typeof meta.tags === 'string' && meta.tags
          ? [meta.tags]
          : ['笔记'];

      items.push({
        id: note.id,
        title,
        type: 'markdown',
        course,
        folderPath,
        relPath: note.relPosix,
        contentUrl: encodeRelUrl(note.relPosix),
        githubUrl,
        updatedAt: meta.date ? new Date(meta.date).toISOString() : updatedAt,
        sizeBytes: stats.size,
        sizeFormatted: formatBytes(stats.size),
        readingMinutes,
        summary,
        tags,
        headings,
        order: meta.order ? Number(meta.order) : 999,
      });
    }
  }

  // Sort items: order asc, updatedAt desc, title asc
  items.sort((a, b) => {
    if (a.order !== b.order) return a.order - b.order;
    if (a.updatedAt !== b.updatedAt) return b.updatedAt.localeCompare(a.updatedAt);
    return a.title.localeCompare(b.title, 'zh-CN');
  });

  // Group into courses
  const courseMap = new Map();
  for (const item of items) {
    if (!courseMap.has(item.course)) {
      courseMap.set(item.course, []);
    }
    courseMap.get(item.course).push(item);
  }

  const courses = Array.from(courseMap.entries()).map(([name, courseItems]) => ({
    name,
    count: courseItems.length,
    markdownCount: courseItems.filter((i) => i.type === 'markdown').length,
    pdfCount: courseItems.filter((i) => i.type === 'pdf').length,
    items: courseItems,
  }));

  // Read README.md
  const readmePath = path.join(REPO_ROOT, 'README.md');
  let readmeRaw = '# notes_for_wlkt\n如你所见，只是一个普通人的学习笔记，希望能对你有一些帮助';
  if (fs.existsSync(readmePath)) {
    readmeRaw = fs.readFileSync(readmePath, 'utf8');
  }
  const readmeLines = readmeRaw
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);
  const siteTitle = (readmeLines[0] || 'notes_for_wlkt').replace(/^#+\s*/, '');
  const siteSubtitle =
    readmeLines.find((l) => !l.startsWith('#')) ||
    '如你所见，只是一个普通人的学习笔记，希望能对你有一些帮助';

  const manifest = {
    site: {
      title: siteTitle,
      subtitle: siteSubtitle,
      author: 'Chisato-reco',
      repoUrl: 'https://github.com/Chisato-reco/notes_for_wlkt',
      generatedAt: new Date().toISOString(),
    },
    readme: readmeRaw,
    stats: {
      totalNotes: items.length,
      totalCourses: courses.length,
      markdownCount: items.filter((i) => i.type === 'markdown').length,
      pdfCount: items.filter((i) => i.type === 'pdf').length,
    },
    courses,
    items,
  };

  fs.writeFileSync(
    path.join(GENERATED_DIR, 'manifest.json'),
    JSON.stringify(manifest, null, 2),
    'utf8'
  );

  console.log(
    `[scan-content] Indexed ${items.length} item(s) across ${courses.length} course(s).`
  );
}

main();
