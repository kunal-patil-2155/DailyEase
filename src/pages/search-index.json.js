import { getLiveTools } from '../data/tools.js';
import { getCategoryById } from '../data/categories.js';

/**
 * Build-time static JSON search index.
 * Only includes tools with status === 'live'.
 */
export function GET() {
  const index = getLiveTools().map((tool) => {
    const category = getCategoryById(tool.categoryId);
    return {
      id: tool.id,
      name: tool.name,
      categoryId: tool.categoryId,
      categoryName: category ? category.name : '',
      shortDescription: tool.shortDescription,
      keywords: tool.keywords,
    };
  });

  return new Response(JSON.stringify(index), {
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
    },
  });
}
