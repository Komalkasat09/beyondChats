export interface Article {
  id: number;
  title: string;
  slug: string;
  author: string | null;
  publishDate: Date | null;
  content: string;
  sourceUrl: string;
  isUpdated: boolean;
  originalArticleId: number | null;
  references: string | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface ReferenceArticle {
  title: string;
  url: string;
  content: string;
}

export interface SearchResult {
  title: string;
  url: string;
  snippet?: string;
}
