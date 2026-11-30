import { categories, sizes, availabilityLabels, type Product } from './data/products.ts';

export type Filters = { category: string; size: string; availability: string };
export const emptyFilters: Filters = { category:'', size:'', availability:'' };

export function readFilters(search: string): Filters {
  const params = new URLSearchParams(search);
  const category = params.get('categoria') || '';
  const size = params.get('tamanho') || '';
  const availability = params.get('estado') || '';
  return {
    category: categories.includes(category) ? category : '',
    size: sizes.includes(size) ? size : '',
    availability: Object.hasOwn(availabilityLabels, availability) ? availability : '',
  };
}

export function filterProducts(items: Product[], filters: Filters): Product[] {
  return items.filter(p => (!filters.category || p.category === filters.category)
    && (!filters.size || p.size === filters.size)
    && (!filters.availability || p.availability === filters.availability));
}

export function catalogHref(filters: Filters): string {
  const params = new URLSearchParams();
  if (filters.category) params.set('categoria',filters.category);
  if (filters.size) params.set('tamanho',filters.size);
  if (filters.availability) params.set('estado',filters.availability);
  return `#/catalogo${params.size ? `?${params}` : ''}`;
}

export function purchaseMessage(product: Product): string {
  if (product.availability === 'reservada') return 'Esta peça está reservada na demonstração e não pode ser comprada.';
  if (product.availability === 'vendida') return 'Esta peça já foi vendida na demonstração e não pode ser comprada.';
  return 'O checkout simulado será disponibilizado na etapa 3. Nenhuma reserva ou cobrança será criada nesta prévia.';
}
