export interface ContentSection {
  title: string;
  paragraphs: string[];
}

export interface Faq {
  question: string;
  answer: string;
}

export interface Article {
  slug: string;
  title: string;
  excerpt: string;
  paragraphs: string[];
}

export interface PageCopy {
  title: string;
  description: string;
  intro: string;
}

export interface LocaleContent {
  homeTitle: string;
  homeDescription: string;
  heroTitle: string;
  heroLead: string;
  sections: ContentSection[];
  faqs: Faq[];
  audio: PageCopy;
  stories: PageCopy;
  profile: PageCopy;
  blogTitle: string;
  blogDescription: string;
  articles: Article[];
}
