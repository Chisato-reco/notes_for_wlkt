export interface HeadingItem {
  depth: number;
  text: string;
  id: string;
}

export interface NoteItem {
  id: string;
  title: string;
  type: 'markdown' | 'pdf';
  course: string;
  folderPath: string;
  relPath: string;
  contentUrl: string;
  githubUrl: string;
  updatedAt: string;
  sizeBytes: number;
  sizeFormatted: string;
  readingMinutes: number | null;
  summary: string;
  tags: string[];
  headings: HeadingItem[];
  order: number;
}

export interface CourseGroup {
  name: string;
  count: number;
  markdownCount: number;
  pdfCount: number;
  items: NoteItem[];
}

export interface SiteManifest {
  site: {
    title: string;
    subtitle: string;
    author: string;
    repoUrl: string;
    generatedAt: string;
  };
  readme: string;
  stats: {
    totalNotes: number;
    totalCourses: number;
    markdownCount: number;
    pdfCount: number;
  };
  courses: CourseGroup[];
  items: NoteItem[];
}
