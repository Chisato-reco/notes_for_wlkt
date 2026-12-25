import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const SITE_DIR = path.resolve(__dirname, '..');
const REPO_ROOT = path.resolve(SITE_DIR, '..');
const SOURCE_DIR = path.join(SITE_DIR, 'source');
const SYNCED_POSTS_DIR = path.join(SOURCE_DIR, '_posts', 'synced');
const FILES_DIR = path.join(SOURCE_DIR, 'files');
const ABOUT_PAGE_PATH = path.join(SOURCE_DIR, 'about', 'index.md');
const CATEGORIES_PAGE_PATH = path.join(SOURCE_DIR, 'categories', 'index.md');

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

function readSiteRootPrefix() {
  const configPath = path.join(SITE_DIR, '_config.yml');
  if (!fs.existsSync(configPath)) return '/';
  const raw = fs.readFileSync(configPath, 'utf8');
  const m = raw.match(/^root:\s*(.+)$/m);
  if (!m) return '/';
  let root = m[1].trim().replace(/^['"]|['"]$/g, '');
  if (!root.endsWith('/')) root += '/';
  return root;
}

function encodeRelFileUrl(rootPrefix, relPosix) {
  return (
    rootPrefix +
    'files/' +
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

function formatHexoDate(isoOrDate) {
  const d = new Date(isoOrDate);
  if (Number.isNaN(d.getTime())) return '2026-12-07 00:00:00';
  const pad = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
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
    // Fallback to mtime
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

function extractSummary(markdown) {
  // Keep complete section names instead of cutting sentences around equations.
  const text = markdown
    .replace(/^[ \t]*(\x60{3,}|~{3,})[^\n]*\n[^]*?^[ \t]*\1[ \t]*\r?$/gm, '')
    .replace(/^[ \t]*\$\$[^]*?\$\$/gm, '')
    .replace(/^>.*$/gm, '');
  const clean = line => line.replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
    .replace(/[*\x60~]|==/g, '').trim();
  const headings = [...text.matchAll(/^(#{1,2})[ \t]+(.+)$/gm)]
    .filter(m => !m[2].includes('$'));
  const top = headings.filter(m => m[1] === '#');
  const outline = (top.length > 1 ? top : headings).map(m => clean(m[2]));
  const prose = text.split(/\r?\n/)
    .filter(line => /^[\p{L}]/u.test(line) && !/[$\\|<>]/.test(line))
    .map(clean);
  const summary = outline.length ? outline.join(' · ') : prose.join(' ');
  return summary.length > 130 ? summary.slice(0, 128) + '…' : summary;
}

function yamlStr(str) {
  return JSON.stringify(String(str ?? ''));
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

function resolveAssetUrl(target, noteDir, assetLookup, rootPrefix) {
  const cleanTarget = toPosix(target).replace(/^\.\//, '');
  const candidateFromDir =
    noteDir === '.' ? cleanTarget : path.posix.normalize(`${noteDir}/${cleanTarget}`);
  if (assetLookup.byRel.has(candidateFromDir)) {
    return encodeRelFileUrl(rootPrefix, candidateFromDir);
  }
  if (assetLookup.byRel.has(cleanTarget)) {
    return encodeRelFileUrl(rootPrefix, cleanTarget);
  }
  const baseName = path.posix.basename(cleanTarget);
  const byBase = assetLookup.byBase.get(baseName);
  const coursePath = noteDir.split('/')[0] + '/' + cleanTarget;
  if (assetLookup.byRel.has(coursePath)) return encodeRelFileUrl(rootPrefix, coursePath);
  if (byBase && byBase.length === 1) {
    return encodeRelFileUrl(rootPrefix, byBase[0]);
  }
  return null;
}

function transformMarkdown(markdown, ...args) {
  return markdown.split(/(^[ \t]*\x60{3}[^]*?^[ \t]*\x60{3}.*$|\x60[^\x60\n]*\x60)/gm)
    .map((part,i) => i % 2 ? part : transformText(part, ...args)).join('');
}

function transformText(markdown, noteRelPosix, assetLookup, rootPrefix) {
  const noteDir = path.posix.dirname(noteRelPosix);

  // Group adjacent embeds before converting them, without crossing source lines.
  const image = /!\[\[[^\]\n]+\]\]|!\[[^\]\n]*\]\((?:<[^>\n]+>|[^)\n]+)\)/;
  const row = new RegExp('(?:' + image.source + ')(?:[ \\t]*(?:' + image.source + '))+', 'g');
  markdown = markdown.replace(row, group => '<span class="note-images">' + group + '</span>');

  // Obsidian image embed: ![[path/to/img.png|300]]
  let processed = markdown.replace(/!\[\[([^\]|]+)(?:\|([^\]]+))?\]\]/g, (_, targetRaw, alias) => {
    const target = targetRaw.trim();
    const resolved =
      resolveAssetUrl(target, noteDir, assetLookup, rootPrefix) ||
      encodeRelFileUrl(
        rootPrefix,
        toPosix(path.posix.join(noteDir === '.' ? '' : noteDir, target))
      );
    const altText =
      alias && !/^\d+$/.test(alias.trim()) ? alias.trim() : path.posix.basename(target);
    if (alias && /^\d+$/.test(alias.trim())) {
      return `<span><img src="${resolved}" alt="${altText}" width="${alias.trim()}" style="max-width:100%;height:auto" loading="lazy" /></span>`;
    }
    return `![${altText}](${resolved})`;
  });

  // Relative markdown images: ![alt](relative/path.png)
  processed = processed.replace(
    /!\[([^\]]*)\]\((<[^>\n]+>|[^)\n]+?)(?:\s+"([^"]*)")?\)/g,
    (full, alt, href, title) => {
      if (/^(https?:|data:|\/)/i.test(href)) return full;
      href = href.replace(/^<|>$/g, '');
      let decodedHref;
      try { decodedHref = decodeURIComponent(href); } catch { decodedHref = href; }
      const resolved = resolveAssetUrl(decodedHref, noteDir, assetLookup, rootPrefix);
      if (!resolved) return full;
      const titlePart = title ? ` "${title}"` : '';
      return `![${alt}](${resolved}${titlePart})`;
    }
  );

  // Obsidian wiki-link: [[Note|Display]]
  processed = processed.replace(/\[\[([^\]|]+)(?:\|([^\]]+))?\]\]/g, (_, targetRaw, alias) => {
    return alias ? alias.trim() : targetRaw.trim();
  });

  // texmath treats a dollar immediately after a digit as currency.
  processed = processed.replace(/(\d)(?=\$\\[a-zA-Z]+[^$\n]*\$)/g, '$1 ');
  return processed.replace(/(?<!=)==([^=\n](?:.*?[^=\n])?)==(?!=)/g, '<mark>$1</mark>');
}

function main() {
  const rootPrefix = readSiteRootPrefix();
  const lines = fs.readFileSync(path.join(SITE_DIR, 'home-order.txt'), 'utf8')
    .split(/\r?\n/).map(line => line.trim()).filter(line => line && !line.startsWith('#'));
  // Hexo's index generator applies sticky priority before pagination.
  const priority = new Map(lines.map((name, i) => [name, lines.length - i]));

  fs.rmSync(SYNCED_POSTS_DIR, { recursive: true, force: true });
  fs.rmSync(FILES_DIR, { recursive: true, force: true });
  fs.mkdirSync(SYNCED_POSTS_DIR, { recursive: true });
  fs.mkdirSync(FILES_DIR, { recursive: true });

  const dist = path.join(SITE_DIR, 'node_modules/katex/dist');
  const mathDir = path.join(FILES_DIR, 'katex');
  fs.cpSync(path.join(dist, 'fonts'), path.join(mathDir, 'fonts'), { recursive: true });
  fs.copyFileSync(path.join(dist, 'katex.min.css'), path.join(mathDir, 'katex.min.css'));

  const { notes, assets } = walkRepo(REPO_ROOT);

  // Copy image assets into source/files/
  const assetLookup = {
    byRel: new Set(),
    byBase: new Map(),
  };

  for (const asset of assets) {
    const dest = path.join(FILES_DIR, asset.relPosix);
    fs.mkdirSync(path.dirname(dest), { recursive: true });
    fs.copyFileSync(asset.fullPath, dest);
    assetLookup.byRel.add(asset.relPosix);
    const list = assetLookup.byBase.get(asset.name) || [];
    list.push(asset.relPosix);
    assetLookup.byBase.set(asset.name, list);
  }

  let count = 0;

  for (const note of notes) {
    const stats = fs.statSync(note.fullPath);
    const parts = note.relPosix.split('/');
    const course = parts.length > 1 ? parts[0] : '随笔与杂记';
    const updatedIso = getGitModifiedTime(note.relPosix, stats.mtimeMs);
    const githubUrl = `https://github.com/Chisato-reco/notes_for_wlkt/blob/main/${note.relPosix
      .split('/')
      .map(encodeURIComponent)
      .join('/')}`;
    const sizeFormatted = formatBytes(stats.size);

    if (note.ext === '.pdf') {
      const pdfDest = path.join(FILES_DIR, note.relPosix);
      fs.mkdirSync(path.dirname(pdfDest), { recursive: true });
      fs.copyFileSync(note.fullPath, pdfDest);

      const title = path.posix.basename(note.relPosix, note.ext);
      const summary = `${course} · PDF 讲义与复习资料（${sizeFormatted}）`;
      const pdfFileUrl = `files/${note.relPosix
        .split('/')
        .map(encodeURIComponent)
        .join('/')}`;

      const frontmatter = [
        '---',
        `title: ${yamlStr(title)}`,
        `date: ${formatHexoDate(updatedIso)}`,
        `categories:`,
        `  - ${yamlStr(course)}`,
        `tags:`,
        `  - PDF`,
        `note_type: pdf`,
        `pdf_path: ${yamlStr(pdfFileUrl)}`,
        `file_size: ${yamlStr(sizeFormatted)}`,
        `sticky: ${priority.get(note.relPosix) || 0}`,
        `rel_path: ${yamlStr(note.relPosix)}`,
        `github_url: ${yamlStr(githubUrl)}`,
        `summary: ${yamlStr(summary)}`,
        '---',
        '',
        `<!-- PDF note synced from ${note.relPosix} -->`,
        '',
      ].join('\n');

      const postDest = path.join(
        SYNCED_POSTS_DIR,
        note.relPosix.replace(/\.pdf$/i, '.md')
      );
      fs.mkdirSync(path.dirname(postDest), { recursive: true });
      fs.writeFileSync(postDest, frontmatter, 'utf8');
      count++;
    } else {
      const raw = fs.readFileSync(note.fullPath, 'utf8');
      const { meta, body } = parseFrontmatter(raw);
      const processedBody = transformMarkdown(body, note.relPosix, assetLookup, rootPrefix);

      const title = path.parse(note.name).name;
      const summary =
        meta.summary || extractSummary(body) || `${course}课程学习笔记`;
      const tags = Array.isArray(meta.tags)
        ? meta.tags
        : typeof meta.tags === 'string' && meta.tags
          ? [meta.tags]
          : ['笔记'];
      const charCount = processedBody.replace(/\s+/g, '').length;
      const readingMinutes = Math.max(1, Math.round(charCount / 450));
      const postDate = meta.date ? formatHexoDate(meta.date) : formatHexoDate(updatedIso);

      const frontmatterLines = [
        '---',
        `title: ${yamlStr(title)}`,
        `date: ${postDate}`,
        `categories:`,
        `  - ${yamlStr(course)}`,
        `tags:`,
        ...tags.map((t) => `  - ${yamlStr(t)}`),
        `note_type: markdown`,
        `file_size: ${yamlStr(sizeFormatted)}`,
        `reading_minutes: ${readingMinutes}`,
        `sticky: ${priority.get(note.relPosix) || 0}`,
        `rel_path: ${yamlStr(note.relPosix)}`,
        `github_url: ${yamlStr(githubUrl)}`,
        `summary: ${yamlStr(summary)}`,
        '---',
        '',
        processedBody,
      ];

      const postDest = path.join(
        SYNCED_POSTS_DIR,
        note.relPosix.replace(/\.(md|markdown)$/i, '.md')
      );
      fs.mkdirSync(path.dirname(postDest), { recursive: true });
      fs.writeFileSync(postDest, frontmatterLines.join('\n'), 'utf8');
      count++;
    }
  }

  // Sync README.md -> source/about/index.md
  const readmePath = path.join(REPO_ROOT, 'README.md');
  let readmeBody =
    '# notes_for_wlkt\n\n如你所见，只是一个普通人的学习笔记，希望能对你有一些帮助。';
  if (fs.existsSync(readmePath)) {
    readmeBody = fs.readFileSync(readmePath, 'utf8');
  }
  fs.mkdirSync(path.dirname(ABOUT_PAGE_PATH), { recursive: true });
  fs.writeFileSync(
    ABOUT_PAGE_PATH,
    [
      '---',
      'title: "关于仓库"',
      'date: 2026-12-07 00:00:00',
      'layout: page',
      '---',
      '',
      readmeBody,
      '',
      '---',
      '',
      '### 目录说明',
      '',
      '- 仓库根目录下的每个课程文件夹（如 `模电/`）会自动映射为博客的**课程分类**。',
      '- 支持 `.md` 笔记（含 LaTeX 数学公式、代码块、表格、Obsidian 图片引用）与 `.pdf` 讲义在线阅读。',
      '',
    ].join('\n'),
    'utf8'
  );

  // Ensure categories index page exists
  fs.mkdirSync(path.dirname(CATEGORIES_PAGE_PATH), { recursive: true });
  fs.writeFileSync(
    CATEGORIES_PAGE_PATH,
    ['---', 'title: "课程分类"', 'date: 2026-12-07 00:00:00', 'layout: categories', '---', ''].join(
      '\n'
    ),
    'utf8'
  );

  console.log(`[sync-notes] Synced ${count} note(s) and ${assets.length} asset(s) into Hexo source/.`);
}

main();
