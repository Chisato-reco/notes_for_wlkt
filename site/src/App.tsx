import { useState, useEffect, useMemo } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  ChevronRight,
  ExternalLink,
  Github,
  Menu,
  Moon,
  Search,
  Sun,
} from 'lucide-react';
import manifestData from './generated/manifest.json';
import { NoteItem, SiteManifest } from './types';
import { Sidebar } from './components/Sidebar';
import { MarkdownView } from './components/MarkdownView';
import { PdfReader } from './components/PdfReader';
import { SearchModal } from './components/SearchModal';

const manifest = manifestData as SiteManifest;

type ParsedRoute =
  | { view: 'home' }
  | { view: 'about' }
  | { view: 'note'; id: string };

function parseHash(hash: string): ParsedRoute {
  const clean = hash.replace(/^#\/?/, '');
  if (!clean) return { view: 'home' };
  if (clean === 'about') return { view: 'about' };
  if (clean.startsWith('note/')) {
    return { view: 'note', id: decodeURIComponent(clean.slice(5)) };
  }
  return { view: 'home' };
}

function formatDate(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function App() {
  const [hash, setHash] = useState<string>(() => window.location.hash || '#/');
  const [selectedCourse, setSelectedCourse] = useState<string>('全部');
  const [inlineQuery, setInlineQuery] = useState<string>('');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    const saved = localStorage.getItem('wlkt-theme');
    return saved === 'dark' ? 'dark' : 'light';
  });

  const [mdContent, setMdContent] = useState<string>('');
  const [mdLoading, setMdLoading] = useState<boolean>(false);
  const [mdError, setMdError] = useState<string | null>(null);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('wlkt-theme', theme);
  }, [theme]);

  useEffect(() => {
    const onHashChange = () => {
      setHash(window.location.hash || '#/');
      window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen(true);
      } else if (
        e.key === '/' &&
        !searchOpen &&
        document.activeElement?.tagName !== 'INPUT' &&
        document.activeElement?.tagName !== 'TEXTAREA'
      ) {
        e.preventDefault();
        setSearchOpen(true);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [searchOpen]);

  const route = useMemo(() => parseHash(hash), [hash]);

  const activeNote: NoteItem | undefined = useMemo(() => {
    if (route.view !== 'note') return undefined;
    return manifest.items.find((item) => item.id === route.id);
  }, [route]);

  useEffect(() => {
    if (!activeNote || activeNote.type !== 'markdown') {
      setMdContent('');
      setMdError(null);
      return;
    }

    let cancelled = false;
    setMdLoading(true);
    setMdError(null);

    fetch(`${import.meta.env.BASE_URL}${activeNote.contentUrl}`)
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.text();
      })
      .then((text) => {
        if (!cancelled) {
          setMdContent(text);
          setMdLoading(false);
        }
      })
      .catch((err: Error) => {
        if (!cancelled) {
          setMdError(`加载笔记失败：${err.message}`);
          setMdLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [activeNote]);

  const navigate = (nextHash: string) => {
    window.location.hash = nextHash;
  };

  const filteredItems = useMemo(() => {
    const q = inlineQuery.trim().toLowerCase();
    return manifest.items.filter((item) => {
      if (selectedCourse !== '全部' && item.course !== selectedCourse) return false;
      if (!q) return true;
      return (
        item.title.toLowerCase().includes(q) ||
        item.course.toLowerCase().includes(q) ||
        item.summary.toLowerCase().includes(q)
      );
    });
  }, [selectedCourse, inlineQuery]);

  const { prevNote, nextNote } = useMemo(() => {
    if (!activeNote) return { prevNote: undefined, nextNote: undefined };
    const idx = manifest.items.findIndex((i) => i.id === activeNote.id);
    return {
      prevNote: idx > 0 ? manifest.items[idx - 1] : undefined,
      nextNote: idx >= 0 && idx < manifest.items.length - 1 ? manifest.items[idx + 1] : undefined,
    };
  }, [activeNote]);

  const latestUpdate = manifest.items[0]?.updatedAt
    ? formatDate(manifest.items[0].updatedAt)
    : formatDate(manifest.site.generatedAt);

  return (
    <div className="app-shell">
      <header className="topbar">
        <div className="topbar-left">
          <button
            type="button"
            className="icon-btn mobile-menu-btn"
            onClick={() => setSidebarOpen((v) => !v)}
            aria-label="打开目录"
          >
            <Menu size={18} />
          </button>
          <a
            href="#/"
            className="brand-link"
            onClick={(e) => {
              e.preventDefault();
              navigate('#/');
            }}
          >
            <span className="brand-seal">记</span>
            <span>{manifest.site.title}</span>
          </a>
        </div>

        <div className="topbar-right">
          <button
            type="button"
            className="search-trigger"
            onClick={() => setSearchOpen(true)}
          >
            <Search size={14} />
            <span>搜索笔记</span>
            <span className="kbd">Ctrl K</span>
          </button>

          <button
            type="button"
            className="icon-btn"
            onClick={() => setTheme((t) => (t === 'light' ? 'dark' : 'light'))}
            aria-label="切换深浅色主题"
            title={theme === 'light' ? '切换到夜间墨色' : '切换到纸张浅色'}
          >
            {theme === 'light' ? <Moon size={16} /> : <Sun size={16} />}
          </button>

          <a
            className="icon-btn"
            href={manifest.site.repoUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="GitHub 仓库"
            title="在 GitHub 上查看仓库"
          >
            <Github size={16} />
          </a>
        </div>
      </header>

      <div className="workspace-body">
        <Sidebar
          courses={manifest.courses}
          activeRoute={route.view}
          activeCourse={activeNote?.course}
          activeNoteId={activeNote?.id}
          totalNotes={manifest.stats.totalNotes}
          isOpen={sidebarOpen}
          onClose={() => setSidebarOpen(false)}
          onNavigate={navigate}
        />

        <main className="main-pane">
          {route.view === 'home' && (
            <div className="home-container">
              <section className="hero">
                <div className="hero-eyebrow">
                  <span>Study Notes</span>
                  <span>·</span>
                  <span>{manifest.site.author}</span>
                </div>
                <h1 className="hero-title">{manifest.site.title}</h1>
                <p className="hero-subtitle">{manifest.site.subtitle}</p>
                <div className="hero-meta">
                  <span>{manifest.stats.totalCourses} 门课程</span>
                  <span className="hero-meta-dot" />
                  <span>{manifest.stats.totalNotes} 份文档</span>
                  <span className="hero-meta-dot" />
                  <span>最近更新 {latestUpdate}</span>
                </div>
              </section>

              <div className="filter-bar">
                <div className="pill-group">
                  <button
                    type="button"
                    className={`filter-pill ${selectedCourse === '全部' ? 'active' : ''}`}
                    onClick={() => setSelectedCourse('全部')}
                  >
                    全部
                  </button>
                  {manifest.courses.map((c) => (
                    <button
                      key={c.name}
                      type="button"
                      className={`filter-pill ${selectedCourse === c.name ? 'active' : ''}`}
                      onClick={() => setSelectedCourse(c.name)}
                    >
                      {c.name} ({c.count})
                    </button>
                  ))}
                </div>

                <div className="inline-search">
                  <Search size={14} />
                  <input
                    type="text"
                    value={inlineQuery}
                    onChange={(e) => setInlineQuery(e.target.value)}
                    placeholder="筛选当前列表..."
                  />
                </div>
              </div>

              <section className="note-list">
                {filteredItems.length === 0 ? (
                  <div className="empty-state">当前筛选条件下暂无笔记。</div>
                ) : (
                  filteredItems.map((item) => (
                    <a
                      key={item.id}
                      href={`#/note/${encodeURIComponent(item.id)}`}
                      className="note-card"
                      onClick={(e) => {
                        e.preventDefault();
                        navigate(`#/note/${encodeURIComponent(item.id)}`);
                      }}
                    >
                      <div className="note-card-top">
                        <div className="note-badges">
                          <span className="badge-course">{item.course}</span>
                          <span className={`badge-type ${item.type === 'pdf' ? 'pdf' : ''}`}>
                            {item.type === 'pdf' ? 'PDF' : 'MARKDOWN'}
                          </span>
                        </div>
                        <span className="note-date">{formatDate(item.updatedAt)}</span>
                      </div>

                      <h2 className="note-card-title">{item.title}</h2>
                      <p className="note-card-summary">{item.summary}</p>

                      <div className="note-card-footer">
                        <span>{item.relPath}</span>
                        <span>
                          {item.type === 'pdf'
                            ? item.sizeFormatted
                            : `约 ${item.readingMinutes ?? 1} 分钟阅读`}
                        </span>
                      </div>
                    </a>
                  ))
                )}
              </section>

              <div className="repo-tip">
                <strong>自动更新说明：</strong>本站点直接从仓库目录生成索引。以后只需在仓库根目录新建课程文件夹（如{' '}
                <code>数电/</code>、<code>信号与系统/</code>）并上传 <code>.md</code>（支持 LaTeX 公式与 Obsidian 图片语法）或{' '}
                <code>.pdf</code> 文件，推送到 GitHub 后网页会自动重建收录。
              </div>
            </div>
          )}

          {route.view === 'about' && (
            <div className="reader-layout">
              <article className="reader-main">
                <div className="breadcrumb">
                  <button type="button" onClick={() => navigate('#/')}>
                    首页
                  </button>
                  <ChevronRight size={14} />
                  <span>关于仓库</span>
                </div>

                <div className="article-header">
                  <span className="badge-course">README.md</span>
                  <h1 className="article-title">关于 {manifest.site.title}</h1>
                  <div className="article-meta">
                    <span>作者：{manifest.site.author}</span>
                    <a
                      href={manifest.site.repoUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <ExternalLink size={13} />
                      GitHub 原仓库
                    </a>
                  </div>
                </div>

                <MarkdownView content={manifest.readme} />

                <div className="repo-tip" style={{ marginTop: 32 }}>
                  <strong>目录约定：</strong>
                  <br />
                  一级目录作为「课程分类」（例如 <code>模电/</code>），其下的 <code>.md</code> 和{' '}
                  <code>.pdf</code> 文件会被自动扫描展示；<code>.md</code> 中的公式（<code>$...$</code> /{' '}
                  <code>$$...$$</code>）及图片引用均可在网页端直接渲染。
                </div>
              </article>
            </div>
          )}

          {route.view === 'note' && activeNote && (
            <div className="reader-layout">
              <article
                className={`reader-main ${activeNote.type === 'pdf' ? 'pdf-wide' : ''}`}
              >
                <div className="breadcrumb">
                  <button type="button" onClick={() => navigate('#/')}>
                    首页
                  </button>
                  <ChevronRight size={14} />
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedCourse(activeNote.course);
                      navigate('#/');
                    }}
                  >
                    {activeNote.course}
                  </button>
                  <ChevronRight size={14} />
                  <span>{activeNote.title}</span>
                </div>

                <header className="article-header">
                  <div className="note-badges">
                    <span className="badge-course">{activeNote.course}</span>
                    <span className={`badge-type ${activeNote.type === 'pdf' ? 'pdf' : ''}`}>
                      {activeNote.type === 'pdf' ? 'PDF' : 'MARKDOWN'}
                    </span>
                  </div>
                  <h1 className="article-title">{activeNote.title}</h1>
                  <div className="article-meta">
                    <span>更新于 {formatDate(activeNote.updatedAt)}</span>
                    <span>大小 {activeNote.sizeFormatted}</span>
                    {activeNote.readingMinutes && (
                      <span>约 {activeNote.readingMinutes} 分钟阅读</span>
                    )}
                    <a
                      href={activeNote.githubUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <ExternalLink size={13} />
                      查看 GitHub 原文件
                    </a>
                  </div>
                </header>

                {activeNote.type === 'pdf' ? (
                  <PdfReader note={activeNote} />
                ) : mdLoading ? (
                  <div className="empty-state">正在加载笔记内容…</div>
                ) : mdError ? (
                  <div className="empty-state">{mdError}</div>
                ) : (
                  <MarkdownView content={mdContent} />
                )}

                {(prevNote || nextNote) && (
                  <nav className="pager-nav">
                    {prevNote && (
                      <button
                        type="button"
                        className="pager-card"
                        onClick={() => navigate(`#/note/${encodeURIComponent(prevNote.id)}`)}
                      >
                        <div className="pager-label">
                          <ArrowLeft size={12} style={{ verticalAlign: '-1px', marginRight: 4 }} />
                          上一篇
                        </div>
                        <div className="pager-title">{prevNote.title}</div>
                      </button>
                    )}
                    {nextNote && (
                      <button
                        type="button"
                        className="pager-card next"
                        onClick={() => navigate(`#/note/${encodeURIComponent(nextNote.id)}`)}
                      >
                        <div className="pager-label">
                          下一篇
                          <ArrowRight size={12} style={{ verticalAlign: '-1px', marginLeft: 4 }} />
                        </div>
                        <div className="pager-title">{nextNote.title}</div>
                      </button>
                    )}
                  </nav>
                )}
              </article>

              {activeNote.type === 'markdown' && activeNote.headings.length > 0 && (
                <aside className="toc-aside">
                  <div className="toc-title">本篇大纲</div>
                  <nav className="toc-list">
                    {activeNote.headings.map((h, i) => (
                      <a
                        key={`${h.id}-${i}`}
                        href={`#${h.id}`}
                        className={`toc-link depth-${h.depth}`}
                        onClick={(e) => {
                          e.preventDefault();
                          document.getElementById(h.id)?.scrollIntoView({ behavior: 'smooth' });
                        }}
                      >
                        {h.text}
                      </a>
                    ))}
                  </nav>
                </aside>
              )}
            </div>
          )}

          {route.view === 'note' && !activeNote && (
            <div className="home-container">
              <div className="empty-state">
                未找到该笔记，可能已被移动或重命名。
                <div style={{ marginTop: 14 }}>
                  <button
                    type="button"
                    className="btn-pill primary"
                    onClick={() => navigate('#/')}
                  >
                    返回首页
                  </button>
                </div>
              </div>
            </div>
          )}
        </main>
      </div>

      <SearchModal
        isOpen={searchOpen}
        items={manifest.items}
        onClose={() => setSearchOpen(false)}
        onSelect={(id) => navigate(`#/note/${encodeURIComponent(id)}`)}
      />
    </div>
  );
}

export default App;
