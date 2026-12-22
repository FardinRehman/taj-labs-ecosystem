import type { Category } from '../types';
/** The specification's example categories, shown until the backend
 * supplies the centrally managed list. */
const names: Array<[string, string]> = [
  ['Android Applications', 'Apps built for Android devices.'],
  ['Windows Applications', 'Desktop software for Windows.'],
  ['Web Applications', 'Tools and experiences that run in the browser.'],
  ['Developer Tools', 'Utilities for building software.'],
  ['Utilities', 'Everyday helpers and small tools.'],
  ['Experimental Projects', 'Ideas being explored and prototyped.'],
  ['Other', 'Everything else in the ecosystem.'],
];
export const seedCategories: Category[] = names.map(([name, description], i) => ({
  id: `category-${i + 1}`, name, description, icon: '', visible: true,
  createdAt: '', updatedAt: '',
}));
