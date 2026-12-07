import { useState, useEffect } from 'react';
import {
  BookOpen,
  ChevronDown,
  ChevronRight,
  FileText,
  FileType2,
  Home,
  Info,
} from 'lucide-react';
import { CourseGroup } from '../types';

interface SidebarProps {
  courses: CourseGroup[];
  activeRoute: string;
  activeCourse?: string;
  activeNoteId?: string;
  totalNotes: number;
  isOpen: boolean;
  onClose: () => void;
  onNavigate: (hash: string) => void;
}

export function Sidebar({
  courses,
  activeRoute,
  activeCourse,
  activeNoteId,
  totalNotes,
  isOpen,
  onClose,
  onNavigate,
}: SidebarProps) {
  const [expanded, setExpanded] = useState<Record<string, boolean>>(() => {
    const init: Record<string, boolean> = {};
    for (const c of courses) {
      init[c.name] = true;
    }
    return init;
  });

  useEffect(() => {
    if (activeCourse) {
      setExpanded((prev) => ({ ...prev, [activeCourse]: true }));
    }
  }, [activeCourse]);

  const toggleCourse = (name: string) => {
    setExpanded((prev) => ({ ...prev, [name]: !prev[name] }));
  };

  const go = (hash: string) => {
    onNavigate(hash);
    onClose();
  };

  return (
    <>
      <div
        className={isOpen ? 'sidebar-backdrop open' : 'sidebar-backdrop'}
        onClick={onClose}
      />
      <aside className={isOpen ? 'sidebar open' : 'sidebar'}>
        <div>
          <button
            type="button"
            className={`sidebar-nav-item ${activeRoute === 'home' && !activeCourse ? 'active' : ''}`}
            onClick={() => go('#/')}
          >
            <span className="sidebar-nav-left">
              <Home size={15} />
              <span className="sidebar-nav-text">全部笔记</span>
            </span>
            <span className="sidebar-count">{totalNotes}</span>
          </button>

          <button
            type="button"
            className={`sidebar-nav-item ${activeRoute === 'about' ? 'active' : ''}`}
            onClick={() => go('#/about')}
          >
            <span className="sidebar-nav-left">
              <Info size={15} />
              <span className="sidebar-nav-text">关于仓库</span>
            </span>
          </button>

          <div className="sidebar-section-label">课程目录</div>

          {courses.map((course) => {
            const isExpanded = expanded[course.name] ?? true;
            return (
              <div className="course-group" key={course.name}>
                <button
                  type="button"
                  className="course-toggle"
                  onClick={() => toggleCourse(course.name)}
                >
                  <span className="sidebar-nav-left">
                    <BookOpen size={14} style={{ color: 'var(--accent)' }} />
                    <span className="sidebar-nav-text">{course.name}</span>
                  </span>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                    <span className="sidebar-count">{course.count}</span>
                    {isExpanded ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
                  </span>
                </button>

                {isExpanded && (
                  <div className="course-children">
                    {course.items.map((item) => (
                      <button
                        key={item.id}
                        type="button"
                        className={`sidebar-nav-item ${activeNoteId === item.id ? 'active' : ''}`}
                        onClick={() => go(`#/note/${encodeURIComponent(item.id)}`)}
                        title={item.title}
                      >
                        <span className="sidebar-nav-left">
                          {item.type === 'pdf' ? (
                            <FileType2 size={14} style={{ color: 'var(--accent-seal)', flexShrink: 0 }} />
                          ) : (
                            <FileText size={14} style={{ flexShrink: 0 }} />
                          )}
                          <span className="sidebar-nav-text">{item.title}</span>
                        </span>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        <div className="sidebar-footer">
          往仓库新建课程文件夹并放入 <code>.md</code> 或 <code>.pdf</code>，推送后即可自动收录。
        </div>
      </aside>
    </>
  );
}
