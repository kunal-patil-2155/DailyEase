import { getCategoryById } from './categories.js';

/**
 * Central Tool Registry (Single Source of Truth)
 * Note: In Phase 1, all P0 tools have status 'coming-soon' until Phase 2 implements their engines & routes.
 *
 * @typedef {'P0' | 'P1' | 'P2' | 'P3'} Priority
 * @typedef {'live' | 'beta' | 'coming-soon'} ToolStatus
 *
 * @typedef {Object} ToolEntry
 * @property {string} id
 * @property {string} name
 * @property {string} categoryId
 * @property {string} shortDescription
 * @property {string[]} keywords
 * @property {string[]} relatedToolIds
 * @property {Priority} priority
 * @property {ToolStatus} status
 * @property {boolean} featured
 * @property {{ title: string, description: string }} seo
 */

/** @type {ToolEntry[]} */
export const TOOLS = [
  {
    id: 'emi-calculator',
    name: 'EMI Calculator',
    categoryId: 'money-finance',
    shortDescription: 'Calculate monthly loan EMI, total interest, and repayment breakdown.',
    keywords: ['loan', 'emi', 'home loan', 'car loan', 'interest', 'bank'],
    relatedToolIds: ['gst-calculator', 'percentage-calculator', 'discount-calculator'],
    priority: 'P0',
    status: 'live',
    featured: true,
    seo: {
      title: 'EMI Calculator India — DailyEase',
      description: 'Calculate monthly EMI, total interest, and total loan payment with reducing-balance math.',
    },
  },
  {
    id: 'gst-calculator',
    name: 'GST Calculator',
    categoryId: 'money-finance',
    shortDescription: 'Add or remove GST with intra-state (CGST/SGST) and inter-state (IGST) split.',
    keywords: ['gst', 'tax', 'cgst', 'sgst', 'igst', 'india', 'invoice'],
    relatedToolIds: ['discount-calculator', 'percentage-calculator', 'emi-calculator'],
    priority: 'P0',
    status: 'live',
    featured: true,
    seo: {
      title: 'GST Calculator India — DailyEase',
      description: 'Calculate inclusive and exclusive GST with CGST, SGST, and IGST breakdown.',
    },
  },
  {
    id: 'percentage-calculator',
    name: 'Percentage Calculator',
    categoryId: 'money-finance',
    shortDescription: 'Find percentage of a value, percentage share, and percentage increase or decrease.',
    keywords: ['percent', 'percentage', 'increase', 'decrease', 'ratio'],
    relatedToolIds: ['discount-calculator', 'gst-calculator', 'cgpa-calculator'],
    priority: 'P0',
    status: 'live',
    featured: true,
    seo: {
      title: 'Percentage Calculator — DailyEase',
      description: 'Quickly calculate percentages, percentage change, and ratios.',
    },
  },
  {
    id: 'discount-calculator',
    name: 'Discount Calculator',
    categoryId: 'money-finance',
    shortDescription: 'Calculate final sale price or find the exact discount percentage.',
    keywords: ['discount', 'sale', 'offer', 'price', 'savings'],
    relatedToolIds: ['percentage-calculator', 'gst-calculator', 'emi-calculator'],
    priority: 'P0',
    status: 'live',
    featured: true,
    seo: {
      title: 'Discount Calculator — DailyEase',
      description: 'Calculate discounted prices and savings percentage instantly.',
    },
  },
  {
    id: 'attendance-calculator',
    name: 'Attendance Calculator',
    categoryId: 'student-life',
    shortDescription: 'Check current attendance and how many classes you need or can miss.',
    keywords: ['attendance', 'college', '75%', 'classes', 'student'],
    relatedToolIds: ['cgpa-calculator', 'percentage-calculator'],
    priority: 'P0',
    status: 'live',
    featured: true,
    seo: {
      title: 'Attendance Calculator — DailyEase',
      description: 'Track your class attendance percentage and plan around your target threshold.',
    },
  },
  {
    id: 'cgpa-calculator',
    name: 'CGPA Calculator',
    categoryId: 'student-life',
    shortDescription: 'Compute credit-weighted CGPA on a configurable 10-point university scale.',
    keywords: ['cgpa', 'gpa', 'grades', 'credits', 'university', 'college'],
    relatedToolIds: ['attendance-calculator', 'percentage-calculator'],
    priority: 'P0',
    status: 'live',
    featured: true,
    seo: {
      title: 'CGPA Calculator India — DailyEase',
      description: 'Calculate credit-weighted CGPA on a configurable 10-point scale.',
    },
  },
  {
    id: 'fuel-cost-calculator',
    name: 'Fuel Cost Calculator',
    categoryId: 'travel-vehicle',
    shortDescription: 'Estimate fuel required, total trip cost, cost per km, and per-person split.',
    keywords: ['fuel', 'petrol', 'diesel', 'mileage', 'trip', 'cost'],
    relatedToolIds: ['unit-converter', 'percentage-calculator'],
    priority: 'P0',
    status: 'live',
    featured: true,
    seo: {
      title: 'Fuel Cost Calculator — DailyEase',
      description: 'Estimate trip fuel consumption, total cost, and cost per passenger.',
    },
  },
  {
    id: 'unit-converter',
    name: 'Unit Converter',
    categoryId: 'create-convert',
    shortDescription: 'Convert length, weight, temperature, area, volume, and speed offline.',
    keywords: ['unit', 'convert', 'length', 'weight', 'temperature', 'area'],
    relatedToolIds: ['fuel-cost-calculator', 'percentage-calculator'],
    priority: 'P0',
    status: 'live',
    featured: true,
    seo: {
      title: 'Unit Converter — DailyEase',
      description: 'Offline unit converter for length, weight, temperature, area, volume, and speed.',
    },
  },
];

/**
 * Validate registry integrity during build/dev.
 * Throws on duplicate IDs or broken category/related references.
 */
export function validateToolRegistry() {
  const ids = new Set();
  for (const tool of TOOLS) {
    if (ids.has(tool.id)) {
      throw new Error(`Duplicate tool ID in registry: "${tool.id}"`);
    }
    ids.add(tool.id);

    if (!getCategoryById(tool.categoryId)) {
      throw new Error(`Tool "${tool.id}" references unknown category "${tool.categoryId}"`);
    }
  }

  for (const tool of TOOLS) {
    for (const relId of tool.relatedToolIds) {
      if (!ids.has(relId)) {
        throw new Error(`Tool "${tool.id}" references unknown related tool "${relId}"`);
      }
    }
  }
}

validateToolRegistry();

/**
 * @param {string} id
 * @returns {ToolEntry | undefined}
 */
export function getToolById(id) {
  return TOOLS.find((t) => t.id === id);
}

/** @returns {ToolEntry[]} */
export function getLiveTools() {
  return TOOLS.filter((t) => t.status === 'live');
}

/** @returns {ToolEntry[]} */
export function getFeaturedTools() {
  return TOOLS.filter((t) => t.featured);
}

/**
 * @param {string} categoryId
 * @returns {ToolEntry[]}
 */
export function getToolsByCategory(categoryId) {
  return TOOLS.filter((t) => t.categoryId === categoryId);
}
