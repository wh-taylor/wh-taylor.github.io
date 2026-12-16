export interface CVData {
  profile: {
    name: string;
    emails: string[];
    linkedin: string;
    github: string;
  };
  education: Array<{
    institution: string;
    location: string;
    degree: string;
    gpa?: string;
    dates: string;
    coursework?: Record<string, Array<{ name: string; code: string }>>;
    research_interests?: string[];
    activities?: string[];
    directed_reading?: Array<{
      title: string;
      author: string;
      term: string;
    }>;
  }>;
  research: Array<{
    institution: string;
    location: string;
    positions: Array<{
      title: string;
      context?: string;
      dates: string;
      related_project?: string;
      link?: string;
      title_link?: string;
      image?: string;
      image_alt?: string;
      bullets: string[];
    }>;
  }>;
  experience: Array<{
    institution: string;
    location: string;
    positions: Array<{
      title: string;
      dates: string;
      link?: string;
      title_link?: string;
      image?: string;
      image_alt?: string;
      bullets: string[];
    }>;
  }>;
  projects: Array<{
    name: string;
    slug: string;
    language: string;
    tagline: string;
    date: string;
    link?: string;
    title_link?: string;
    image?: string;
    image_alt?: string;
    bullets: string[];
  }>;
  awards: Array<{
    title: string;
    issuer: string;
    description: string;
    year: string;
    image?: string;
    image_alt?: string;
  }>;
  skills: Record<string, string[]>;
}

export interface MarkdownPageData {
  slug: string;
  title: string;
  date: string;
  tags: string[];
  markdown: string;
}

export type BlogPostData = MarkdownPageData;
export type WorkPostData = MarkdownPageData;
