import { useState, useEffect } from 'react';
import { Download, ExternalLink, Maximize2, Minimize2 } from 'lucide-react';
import { NoteItem } from '../types';

interface PdfReaderProps {
  note: NoteItem;
}

export function PdfReader({ note }: PdfReaderProps) {
  const [isFullscreen, setIsFullscreen] = useState(false);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isFullscreen) {
        setIsFullscreen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isFullscreen]);

  const pdfUrl = `${import.meta.env.BASE_URL}${note.contentUrl}`;
  const viewerUrl = `${pdfUrl}#view=FitH`;

  return (
    <div>
      <div className={isFullscreen ? 'pdf-frame-wrap fullscreen' : 'pdf-frame-wrap'}>
        <div className="pdf-toolbar">
          <span className="pdf-toolbar-info">
            PDF 文档 · {note.sizeFormatted}
          </span>
          <div className="pdf-toolbar-actions">
            <a
              className="btn-pill"
              href={pdfUrl}
              target="_blank"
              rel="noopener noreferrer"
            >
              <ExternalLink size={14} />
              新标签页打开
            </a>
            <a
              className="btn-pill primary"
              href={pdfUrl}
              download={`${note.title}.pdf`}
            >
              <Download size={14} />
              下载 PDF
            </a>
            <button
              type="button"
              className="btn-pill"
              onClick={() => setIsFullscreen((v) => !v)}
              title={isFullscreen ? '退出全屏 (Esc)' : '全屏阅读'}
            >
              {isFullscreen ? <Minimize2 size={14} /> : <Maximize2 size={14} />}
              {isFullscreen ? '退出全屏' : '全屏'}
            </button>
          </div>
        </div>
        <iframe
          className="pdf-frame"
          src={viewerUrl}
          title={note.title}
        />
      </div>
      <p className="pdf-fallback-note">
        若浏览器未自动渲染内嵌 PDF，可点击上方「新标签页打开」或「下载 PDF」查看。
      </p>
    </div>
  );
}
