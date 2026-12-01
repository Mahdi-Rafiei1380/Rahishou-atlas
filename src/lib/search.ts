import MiniSearch from 'minisearch';
import { AtlasItem } from '../types/atlas';
import { norm } from './utils';

let miniSearchInstance: MiniSearch<AtlasItem> | null = null;

export function initSearchIndex(items: AtlasItem[]): MiniSearch<AtlasItem> {
  if (miniSearchInstance) return miniSearchInstance;

  miniSearchInstance = new MiniSearch<AtlasItem>({
    fields: ['subaxis', 'products', 'axis', 'macro', 'domain', 'industry', 'outcome', 'description'],
    storeFields: ['id', 'subaxis', 'macro', 'domain', 'axis'],
    tokenize: (text) => norm(text).split(/[\s,،؛;.()\-_\/]+/).filter(Boolean),
    processTerm: (term) => norm(term),
    searchOptions: {
      prefix: true,
      fuzzy: 0.25,
      boost: {
        subaxis: 3,
        products: 2,
        axis: 1.8,
        macro: 1.5,
        domain: 1.5,
        industry: 1.2,
        outcome: 1.1,
        description: 1,
      },
    },
  });

  miniSearchInstance.addAll(items);
  return miniSearchInstance;
}

export function searchAtlasItems(query: string, allItems: AtlasItem[]): AtlasItem[] {
  const cleanQ = norm(query);
  if (!cleanQ) return allItems;

  if (!miniSearchInstance) {
    initSearchIndex(allItems);
  }

  try {
    const results = miniSearchInstance!.search(cleanQ);
    if (!results.length) {
      // Fallback to substring matching if fuzzy found nothing
      return allItems.filter((item) => {
        const full = norm(
          `${item.id} ${item.subaxis} ${item.axis} ${item.macro} ${item.domain} ${item.products} ${item.industry} ${item.outcome} ${item.description}`
        );
        return full.includes(cleanQ);
      });
    }

    const itemMap = new Map<string, AtlasItem>();
    allItems.forEach((i) => itemMap.set(i.id, i));

    const matchedItems: AtlasItem[] = [];
    results.forEach((res) => {
      const item = itemMap.get(res.id);
      if (item) matchedItems.push(item);
    });

    return matchedItems;
  } catch (err) {
    console.error('Search error', err);
    return allItems.filter((item) => norm(item.subaxis).includes(cleanQ));
  }
}
