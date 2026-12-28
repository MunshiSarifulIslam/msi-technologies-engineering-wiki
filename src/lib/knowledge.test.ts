import test from 'node:test';
import assert from 'node:assert/strict';
import {
  ARTICLE_BY_ID,
  DOC_ARTICLES,
  DOC_CATEGORIES,
  getPopularArticles,
  getRecentlyUpdatedArticles,
} from '../content/index';
import { buildBreadcrumbs, getAdjacentArticles, resolveRoute } from './routing';
import { searchDocumentation } from './search';
import {
  articleToMarkdown,
  extractArticleDocument,
  extractCorpusManifest,
  extractFullKnowledgeCorpus,
} from './extractor';

test('corpus integrity: every article has unique ID, unique path, unique canonical URL, and valid related links', () => {
  const seenIds = new Set<string>();
  const seenPaths = new Set<string>();
  const seenCanonicalUrls = new Set<string>();

  assert.equal(DOC_CATEGORIES.length, 6);
  assert.ok(DOC_ARTICLES.length >= 18, 'Expected at least 18 documentation articles');

  for (const article of DOC_ARTICLES) {
    assert.ok(!seenIds.has(article.id), `Duplicate article ID: ${article.id}`);
    assert.ok(!seenPaths.has(article.path), `Duplicate article path: ${article.path}`);
    assert.ok(
      !seenCanonicalUrls.has(article.canonicalUrl),
      `Duplicate canonical URL: ${article.canonicalUrl}`
    );

    seenIds.add(article.id);
    seenPaths.add(article.path);
    seenCanonicalUrls.add(article.canonicalUrl);

    assert.ok(article.path.startsWith(`/docs/${article.categorySlug}/`));
    assert.ok(article.canonicalUrl.endsWith(article.path));
    assert.ok(article.sections.length >= 1, `Article ${article.id} must have sections`);

    const sectionIds = new Set<string>();
    for (const section of article.sections) {
      assert.ok(!sectionIds.has(section.id), `Duplicate section anchor ${section.id} in ${article.id}`);
      sectionIds.add(section.id);
    }

    for (const relatedId of article.relatedIds) {
      assert.ok(
        Boolean(ARTICLE_BY_ID[relatedId]),
        `Broken relatedId ${relatedId} in article ${article.id}`
      );
      assert.notEqual(relatedId, article.id, `Article ${article.id} should not reference itself`);
    }
  }
});

test('routing resolves home, category, article, and unknown routes with accurate breadcrumbs', () => {
  const home = resolveRoute('/');
  assert.equal(home.kind, 'home');
  assert.deepEqual(buildBreadcrumbs(home), [{ label: 'Home', path: '/', isCurrent: true }]);

  const category = resolveRoute('/docs/authentication-identity/');
  assert.equal(category.kind, 'category');
  if (category.kind === 'category') {
    assert.equal(category.category.slug, 'authentication-identity');
    assert.equal(category.articles.length, 3);
  }

  const article = resolveRoute('/docs/authentication-identity/token-lifecycle');
  assert.equal(article.kind, 'article');
  if (article.kind === 'article') {
    assert.equal(article.article.id, 'MSI-AUTH-002');
    const crumbs = buildBreadcrumbs(article);
    assert.equal(crumbs.length, 3);
    assert.equal(crumbs[1].label, 'Authentication & Identity');
    assert.equal(crumbs[2].isCurrent, true);
  }

  const missing = resolveRoute('/docs/non-existent/page');
  assert.equal(missing.kind, 'not-found');
});

test('adjacent article navigation links cleanly across category boundaries', () => {
  const first = getAdjacentArticles('MSI-AUTH-001');
  assert.equal(first.previous, null);
  assert.equal(first.next?.id, 'MSI-AUTH-002');

  const third = getAdjacentArticles('MSI-AUTH-003');
  assert.equal(third.previous?.id, 'MSI-AUTH-002');
  assert.equal(third.next?.id, 'MSI-API-001');
});

test('full-text search ranks exact ID, title, and deep section content accurately', () => {
  const idMatch = searchDocumentation('MSI-AUTH-002');
  assert.equal(idMatch[0]?.article.id, 'MSI-AUTH-002');

  const pkceMatch = searchDocumentation('PKCE code_verifier');
  assert.equal(pkceMatch[0]?.article.id, 'MSI-AUTH-001');

  const webhookMatch = searchDocumentation('HMAC-SHA256');
  assert.equal(webhookMatch[0]?.article.id, 'MSI-API-003');
  assert.equal(webhookMatch[0]?.matchedSectionId, 'signature-verification');

  const categoryScoped = searchDocumentation('token', {
    categorySlug: 'engineering-security-standards',
  });
  assert.ok(categoryScoped.every((r) => r.article.categorySlug === 'engineering-security-standards'));

  const noResults = searchDocumentation('xyznonexistentterm999');
  assert.equal(noResults.length, 0);
});

test('programmatic extraction produces stable metadata, section anchor URLs, and valid markdown', () => {
  const manifest = extractCorpusManifest();
  assert.equal(manifest.organization, 'MSI Technologies');
  assert.equal(manifest.totalArticles, DOC_ARTICLES.length);

  const authDoc = extractArticleDocument(ARTICLE_BY_ID['MSI-AUTH-001']);
  assert.equal(authDoc.pageId, 'MSI-AUTH-001');
  assert.equal(
    authDoc.sourceUrl,
    'https://wiki.msitech.example/docs/authentication-identity/login-authentication-flow'
  );
  assert.ok(authDoc.sections[0].anchorUrl.includes('#overview'));

  const markdown = articleToMarkdown(ARTICLE_BY_ID['MSI-GOV-003']);
  assert.ok(markdown.includes('page_id: MSI-GOV-003'));
  assert.ok(markdown.includes('## Stable Page Identifiers & Canonical URL Policy'));
});

test('full knowledge corpus API payload includes all 18 documents with full section content, tables, and code snippets', () => {
  const corpus = extractFullKnowledgeCorpus();
  assert.equal(corpus.organization, 'MSI Technologies');
  assert.equal(corpus.portalName, 'MSI Technologies Engineering Wiki');
  assert.equal(corpus.schemaVersion, '1.0.0');
  assert.ok(corpus.generatedAt.length > 0);
  assert.equal(corpus.totalCategories, 6);
  assert.equal(corpus.totalArticles, 18);
  assert.equal(corpus.documents.length, 18);

  for (const doc of corpus.documents) {
    assert.ok(doc.pageId.startsWith('MSI-'));
    assert.ok(doc.title.length > 0);
    assert.ok(doc.categorySlug.length > 0);
    assert.ok(doc.sourceUrl.startsWith('https://wiki.msitech.example/docs/'));
    assert.ok(/^\d{4}-\d{2}-\d{2}$/.test(doc.lastUpdated));
    assert.ok(doc.ownerTeam.length > 0);
    assert.ok(doc.sections.length >= 1);

    for (const section of doc.sections) {
      assert.ok(section.sectionId.length > 0);
      assert.ok(section.heading.length > 0);
      assert.ok(section.content.trim().length > 20, `Empty section content in ${doc.pageId}#${section.sectionId}`);
    }
  }

  const authFlow = corpus.documents.find((d) => d.pageId === 'MSI-AUTH-001');
  assert.ok(authFlow);
  const allAuthContent = authFlow.sections.map((s) => s.content).join('\n');
  assert.ok(allAuthContent.includes('| Parameter | Required |'), 'Expected markdown table in MSI-AUTH-001');
  assert.ok(allAuthContent.includes('```typescript'), 'Expected TypeScript code block in MSI-AUTH-001');
});

test('recently updated and popular article selectors return deterministic ordered lists', () => {
  const recent = getRecentlyUpdatedArticles(5);
  assert.equal(recent.length, 5);
  assert.ok(recent[0].lastUpdated >= recent[1].lastUpdated);

  const popular = getPopularArticles(6);
  assert.equal(popular.length, 6);
  assert.equal(popular[0].popularRank, 1);
});
