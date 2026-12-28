export type CategorySlug =
  | 'authentication-identity'
  | 'api-documentation'
  | 'application-architecture'
  | 'engineering-security-standards'
  | 'development-guidelines'
  | 'governance-policies';

export type CategoryIconName =
  | 'shield-check'
  | 'code-2'
  | 'network'
  | 'lock'
  | 'git-pull-request'
  | 'scale';

export interface DocCategory {
  id: string;
  slug: CategorySlug;
  title: string;
  shortTitle: string;
  description: string;
  ownerTeam: string;
  path: string;
  canonicalUrl: string;
  icon: CategoryIconName;
  order: number;
}

export interface DocListItem {
  lead?: string;
  text: string;
}

export type DiagramId =
  | 'auth-flow'
  | 'token-lifecycle'
  | 'system-topology'
  | 'service-mesh';

export type DocBlock =
  | {
      type: 'paragraph';
      text: string;
    }
  | {
      type: 'list';
      ordered?: boolean;
      items: DocListItem[];
    }
  | {
      type: 'table';
      caption?: string;
      headers: string[];
      rows: string[][];
      numericColumns?: number[];
    }
  | {
      type: 'code';
      language: string;
      filename?: string;
      code: string;
    }
  | {
      type: 'callout';
      variant: 'info' | 'warning' | 'security';
      title: string;
      body: string;
    }
  | {
      type: 'endpoint';
      method: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
      path: string;
      authScope: string;
      summary: string;
    }
  | {
      type: 'diagram';
      diagramId: DiagramId;
      caption: string;
    };

export interface DocSection {
  id: string;
  heading: string;
  blocks: DocBlock[];
}

export interface DocArticle {
  id: string;
  slug: string;
  categorySlug: CategorySlug;
  path: string;
  canonicalUrl: string;
  title: string;
  summary: string;
  ownerTeam: string;
  author: string;
  lastUpdated: string;
  readTimeMinutes: number;
  status: 'Current' | 'Review Scheduled';
  reviewCycleDays: number;
  popularRank?: number;
  quickLinkLabel?: string;
  keywords: string[];
  sections: DocSection[];
  relatedIds: string[];
}

export interface KnowledgeCorpus {
  organization: string;
  portalName: string;
  baseUrl: string;
  schemaVersion: string;
  generatedAt: string;
  categories: DocCategory[];
  articles: DocArticle[];
}
