import { vi } from 'vitest';

// Exercise the original seven layouts independently of edits to the live catalog.
vi.mock('./data/content.json', async importOriginal => {
  const { default: data } = await importOriginal<{ default: typeof import('./data/content.json') }>();
  return { default: { ...data, catalog: [{"key":"chatbot","group":"업무","drawing":"chatbot","thumbnail":"","detail":""},
    {"key":"readers","group":"업무","drawing":"contactless","thumbnail":"","detail":""},
    {"key":"embedded","group":"업무","drawing":"controller","thumbnail":"","detail":""},
    {"key":"mudflat","group":"소프트웨어","drawing":"mudflat","thumbnail":"","detail":""},
    {"key":"packets","group":"소프트웨어","drawing":"packets","thumbnail":"","detail":""},
    {"key":"rcs","group":"로보틱스","drawing":"rover","thumbnail":"","detail":""},
    {"key":"slam","group":"로보틱스","drawing":"navigation","thumbnail":"","detail":""}],
    media: Object.fromEntries(Object.keys(data.media).map(k=>[k,''])) } };
});
