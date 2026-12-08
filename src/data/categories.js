/**
 * Central Category Registry (Single Source of Truth)
 * @typedef {Object} Category
 * @property {string} id - Unique slug
 * @property {string} name - Display name
 * @property {string} description - Short description for cards and SEO
 * @property {string} icon - SVG icon key
 * @property {number} order - Display order
 */

/** @type {Category[]} */
export const CATEGORIES = [
  {
    id: 'money-finance',
    name: 'Money & Finance',
    description: 'Plan loans, GST, discounts, percentages, and personal savings with clarity.',
    icon: 'wallet',
    order: 1,
  },
  {
    id: 'student-life',
    name: 'Student Life',
    description: 'Track college attendance, calculate CGPA, and plan your academic goals.',
    icon: 'graduation-cap',
    order: 2,
  },
  {
    id: 'travel-vehicle',
    name: 'Travel & Vehicle',
    description: 'Estimate fuel costs, vehicle mileage, and shared trip expenses.',
    icon: 'car',
    order: 3,
  },
  {
    id: 'home-daily-life',
    name: 'Home & Daily Life',
    description: 'Estimate electricity bills, room area, and everyday household needs.',
    icon: 'home',
    order: 4,
  },
  {
    id: 'create-convert',
    name: 'Create & Convert',
    description: 'Convert units, dates, and text utilities quickly in your browser.',
    icon: 'sliders',
    order: 5,
  },
  {
    id: 'personal-productivity',
    name: 'Personal Productivity',
    description: 'Simple local-first checklists, habits, and deadline planners.',
    icon: 'check-square',
    order: 6,
  },
];

/**
 * Get a category by its ID/slug.
 * @param {string} id
 * @returns {Category | undefined}
 */
export function getCategoryById(id) {
  return CATEGORIES.find((cat) => cat.id === id);
}
