import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import remarkMath from 'remark-math';
import rehypeKatex from 'rehype-katex';
import rehypeHighlight from 'rehype-highlight';
import rehypeSlug from 'rehype-slug';
import 'katex/dist/katex.min.css';
import 'highlight.js/styles/github.css';

interface MarkdownViewProps {
  content: string;
}

export function MarkdownView({ content }: MarkdownViewProps) {
  return (
    <div className="markdown-body">
      <ReactMarkdown
        remarkPlugins={[remarkGfm, remarkMath]}
        rehypePlugins={[rehypeSlug, rehypeKatex, rehypeHighlight]}
        components={{
          img: ({ src, alt, title, ...props }) => {
            const widthMatch = title?.match(/^width=(\d+)$/);
            const width = widthMatch ? Number(widthMatch[1]) : undefined;
            return (
              <img
                src={src}
                alt={alt || ''}
                title={widthMatch ? undefined : title}
                style={width ? { width: `${width}px`, maxWidth: '100%' } : undefined}
                loading="lazy"
                {...props}
              />
            );
          },
          a: ({ href, children, ...props }) => {
            const isExternal = href && /^https?:\/\//i.test(href);
            return (
              <a
                href={href}
                target={isExternal ? '_blank' : undefined}
                rel={isExternal ? 'noopener noreferrer' : undefined}
                {...props}
              >
                {children}
              </a>
            );
          },
        }}
      >
        {content}
      </ReactMarkdown>
    </div>
  );
}
