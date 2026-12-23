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
    shortDescription: 'Convert length, weight, temperature, area, volume, speed, data, time, and Indian land units.',
    keywords: ['unit', 'convert', 'length', 'weight', 'temperature', 'area', 'data', 'time', 'land'],
    relatedToolIds: ['fuel-cost-calculator', 'percentage-calculator'],
    priority: 'P0',
    status: 'live',
    featured: true,
    seo: {
      title: 'Unit Converter — DailyEase',
      description: 'Convert length, weight, temperature, area, volume, speed, data storage, time, and Indian land units.',
    },
  },
  // Money & Finance Expansion
  {
    id: 'sip-calculator',
    name: 'SIP Calculator',
    categoryId: 'money-finance',
    shortDescription: 'Estimate mutual fund SIP future value, total invested amount, and expected returns.',
    keywords: ['sip', 'mutual fund', 'investment', 'returns', 'wealth'],
    relatedToolIds: ['compound-interest-calculator', 'fd-calculator', 'emi-calculator'],
    priority: 'P1',
    status: 'live',
    featured: false,
    seo: {
      title: 'SIP Calculator India — DailyEase',
      description: 'Calculate Systematic Investment Plan (SIP) future value and estimated returns.',
    },
  },
  {
    id: 'simple-interest-calculator',
    name: 'Simple Interest Calculator',
    categoryId: 'money-finance',
    shortDescription: 'Calculate simple interest and total amount for fixed-rate loans or deposits.',
    keywords: ['simple interest', 'si', 'principal', 'rate'],
    relatedToolIds: ['compound-interest-calculator', 'emi-calculator'],
    priority: 'P1',
    status: 'live',
    featured: false,
    seo: {
      title: 'Simple Interest Calculator — DailyEase',
      description: 'Calculate simple interest and total maturity amount quickly.',
    },
  },
  {
    id: 'compound-interest-calculator',
    name: 'Compound Interest Calculator',
    categoryId: 'money-finance',
    shortDescription: 'Calculate compound interest with yearly, half-yearly, quarterly, or monthly compounding.',
    keywords: ['compound interest', 'ci', 'compounding', 'savings'],
    relatedToolIds: ['sip-calculator', 'fd-calculator', 'simple-interest-calculator'],
    priority: 'P1',
    status: 'live',
    featured: false,
    seo: {
      title: 'Compound Interest Calculator — DailyEase',
      description: 'Calculate compound interest and total amount across compounding frequencies.',
    },
  },
  {
    id: 'fd-calculator',
    name: 'FD Calculator',
    categoryId: 'money-finance',
    shortDescription: 'Estimate Fixed Deposit (FD) maturity value and interest earned.',
    keywords: ['fd', 'fixed deposit', 'bank', 'maturity', 'interest'],
    relatedToolIds: ['compound-interest-calculator', 'sip-calculator'],
    priority: 'P1',
    status: 'live',
    featured: false,
    seo: {
      title: 'FD Calculator India — DailyEase',
      description: 'Calculate Fixed Deposit maturity amount and interest earned.',
    },
  },
  {
    id: 'gst-invoice-generator',
    name: 'GST Invoice Generator',
    categoryId: 'money-finance',
    shortDescription: 'Create and download draft GST invoices (CGST, SGST, IGST) as PDF locally in your browser.',
    keywords: ['gst invoice', 'tax invoice', 'billing', 'cgst', 'sgst', 'igst', 'pdf invoice'],
    relatedToolIds: ['gst-calculator', 'income-tax-regime-comparator', 'salary-calculator'],
    priority: 'P1',
    status: 'live',
    featured: true,
    seo: {
      title: 'Free GST Invoice Generator India (PDF) — DailyEase',
      description: 'Generate draft GST invoices with CGST, SGST, and IGST breakdowns and export printable PDFs locally in your browser.',
    },
  },
  {
    id: 'hra-exemption-calculator',
    name: 'HRA Exemption Calculator (2026–27)',
    categoryId: 'money-finance',
    shortDescription: 'Calculate House Rent Allowance (HRA) tax exemption under the Old Tax Regime for Tax Year 2026–27.',
    keywords: ['hra', 'house rent allowance', 'hra exemption', 'metro', 'old regime'],
    relatedToolIds: ['income-tax-regime-comparator', 'salary-calculator', 'emi-calculator'],
    priority: 'P1',
    status: 'live',
    featured: false,
    seo: {
      title: 'HRA Exemption Calculator India (Tax Year 2026–27) — DailyEase',
      description: 'Calculate eligible HRA tax exemption and taxable HRA for metro and non-metro cities under the Optional Old Tax Regime.',
    },
  },
  {
    id: 'income-tax-regime-comparator',
    name: 'Income Tax Regime Comparator (2026–27)',
    categoryId: 'money-finance',
    shortDescription: 'Compare Old vs New Tax Regime (Section 202, Income-tax Act, 2025) for Tax Year 2026–27.',
    keywords: ['income tax', 'new regime', 'old regime', 'section 202', 'tax year 2026-27', 'rebate'],
    relatedToolIds: ['salary-calculator', 'emi-calculator', 'sip-calculator'],
    priority: 'P1',
    status: 'live',
    featured: true,
    seo: {
      title: 'Income Tax Regime Comparator (Tax Year 2026–27) — DailyEase',
      description: 'Compare Old vs New Tax Regime under Section 202 of the Income-tax Act, 2025 for Tax Year 2026–27 with standard deduction, rebate, marginal relief, and 4% cess.',
    },
  },
  {
    id: 'salary-calculator',
    name: 'In-Hand Salary Calculator',
    categoryId: 'money-finance',
    shortDescription: 'Estimate monthly and annual pre-tax in-hand salary from CTC, PF, and professional tax.',
    keywords: ['salary', 'ctc', 'in hand', 'pf', 'payroll'],
    relatedToolIds: ['emi-calculator', 'gst-calculator', 'percentage-calculator'],
    priority: 'P1',
    status: 'live',
    featured: false,
    seo: {
      title: 'In-Hand Salary Calculator India — DailyEase',
      description: 'Estimate monthly take-home salary from annual CTC after PF and professional tax.',
    },
  },
  // Student Life Expansion
  {
    id: 'marks-percentage-calculator',
    name: 'Marks Percentage Calculator',
    categoryId: 'student-life',
    shortDescription: 'Calculate exact exam percentage from obtained marks and total marks.',
    keywords: ['marks', 'percentage', 'exam', 'score', 'board'],
    relatedToolIds: ['grade-calculator', 'cgpa-calculator', 'percentage-calculator'],
    priority: 'P1',
    status: 'live',
    featured: false,
    seo: {
      title: 'Marks Percentage Calculator — DailyEase',
      description: 'Calculate exam marks percentage from obtained and total marks.',
    },
  },
  {
    id: 'grade-calculator',
    name: 'Grade Calculator',
    categoryId: 'student-life',
    shortDescription: 'Convert percentage scores into letter grades and 10-point grade points.',
    keywords: ['grade', 'letter grade', 'cgpa', 'marks'],
    relatedToolIds: ['marks-percentage-calculator', 'cgpa-calculator'],
    priority: 'P1',
    status: 'live',
    featured: false,
    seo: {
      title: 'Grade Calculator — DailyEase',
      description: 'Convert exam percentage scores into letter grades and 10-point grade points.',
    },
  },
  {
    id: 'exam-countdown',
    name: 'Exam Countdown',
    categoryId: 'student-life',
    shortDescription: 'Count days and full weeks remaining until your upcoming exam date.',
    keywords: ['exam', 'countdown', 'days left', 'study'],
    relatedToolIds: ['attendance-calculator', 'deadline-planner'],
    priority: 'P1',
    status: 'live',
    featured: false,
    seo: {
      title: 'Exam Countdown — DailyEase',
      description: 'Track days and weeks remaining until your upcoming exam.',
    },
  },
  // Travel & Vehicle Expansion
  {
    id: 'mileage-calculator',
    name: 'Mileage Calculator',
    categoryId: 'travel-vehicle',
    shortDescription: 'Calculate vehicle mileage (km/L) and fuel cost per kilometre from trip distance and fuel used.',
    keywords: ['mileage', 'kmpl', 'fuel efficiency', 'car', 'bike'],
    relatedToolIds: ['fuel-cost-calculator', 'trip-budget-calculator'],
    priority: 'P1',
    status: 'live',
    featured: false,
    seo: {
      title: 'Mileage Calculator — DailyEase',
      description: 'Calculate vehicle mileage in km/L and running cost per kilometre.',
    },
  },
  {
    id: 'trip-budget-calculator',
    name: 'Trip Budget Calculator',
    categoryId: 'travel-vehicle',
    shortDescription: 'Plan total and per-person trip costs across transport, stay, food, and miscellaneous expenses.',
    keywords: ['trip', 'budget', 'travel', 'vacation', 'cost'],
    relatedToolIds: ['fuel-cost-calculator', 'expense-splitter'],
    priority: 'P1',
    status: 'live',
    featured: false,
    seo: {
      title: 'Trip Budget Calculator — DailyEase',
      description: 'Estimate total and per-person travel budgets for your next trip.',
    },
  },
  {
    id: 'expense-splitter',
    name: 'Expense Splitter',
    categoryId: 'travel-vehicle',
    shortDescription: 'Split group bills, restaurant tabs, or trip expenses equally with optional tip.',
    keywords: ['split', 'bill', 'group', 'expense', 'tip'],
    relatedToolIds: ['trip-budget-calculator', 'percentage-calculator'],
    priority: 'P1',
    status: 'live',
    featured: false,
    seo: {
      title: 'Expense Splitter — DailyEase',
      description: 'Split group bills and trip expenses equally per person.',
    },
  },
  // Home & Daily Life
  {
    id: 'electricity-cost-estimator',
    name: 'Electricity Cost Estimator',
    categoryId: 'home-daily-life',
    shortDescription: 'Estimate your monthly electricity bill from consumed units (kWh), tariff rate, and fixed charge.',
    keywords: ['electricity', 'bill', 'kwh', 'units', 'power'],
    relatedToolIds: ['appliance-consumption-calculator', 'room-area-calculator'],
    priority: 'P1',
    status: 'live',
    featured: false,
    seo: {
      title: 'Electricity Cost Estimator — DailyEase',
      description: 'Estimate electricity bill from kWh units, per-unit rate, and fixed charges.',
    },
  },
  {
    id: 'appliance-consumption-calculator',
    name: 'Appliance Consumption Calculator',
    categoryId: 'home-daily-life',
    shortDescription: 'Calculate daily and monthly kWh usage and running cost for home appliances.',
    keywords: ['appliance', 'watts', 'kwh', 'ac', 'electricity'],
    relatedToolIds: ['electricity-cost-estimator'],
    priority: 'P1',
    status: 'live',
    featured: false,
    seo: {
      title: 'Appliance Consumption Calculator — DailyEase',
      description: 'Calculate daily and monthly power consumption and cost for any appliance.',
    },
  },
  {
    id: 'paint-quantity-calculator',
    name: 'Paint Quantity Calculator',
    categoryId: 'home-daily-life',
    shortDescription: 'Estimate litres of paint needed based on wall area, coats, and coverage.',
    keywords: ['paint', 'wall', 'litres', 'home', 'renovation'],
    relatedToolIds: ['room-area-calculator'],
    priority: 'P1',
    status: 'live',
    featured: false,
    seo: {
      title: 'Paint Quantity Calculator — DailyEase',
      description: 'Estimate paint quantity in litres from wall area and number of coats.',
    },
  },
  {
    id: 'room-area-calculator',
    name: 'Room Area Calculator',
    categoryId: 'home-daily-life',
    shortDescription: 'Calculate room floor area in sq ft and sq m with optional flooring waste allowance.',
    keywords: ['room', 'area', 'flooring', 'sqft', 'sqm'],
    relatedToolIds: ['paint-quantity-calculator', 'unit-converter'],
    priority: 'P1',
    status: 'live',
    featured: false,
    seo: {
      title: 'Room Area Calculator — DailyEase',
      description: 'Calculate room area in square feet and square metres.',
    },
  },
  {
    id: 'age-calculator',
    name: 'Age Calculator',
    categoryId: 'home-daily-life',
    shortDescription: 'Calculate exact age in years, months, days, and total days lived.',
    keywords: ['age', 'dob', 'birthday', 'years', 'days'],
    relatedToolIds: ['date-difference-calculator', 'exam-countdown'],
    priority: 'P1',
    status: 'live',
    featured: false,
    seo: {
      title: 'Age Calculator — DailyEase',
      description: 'Calculate exact age in years, months, days, and total days.',
    },
  },
  // Create & Convert Expansion
  {
    id: 'date-difference-calculator',
    name: 'Date Difference Calculator',
    categoryId: 'create-convert',
    shortDescription: 'Find the exact number of days and weeks between any two calendar dates.',
    keywords: ['date', 'days', 'difference', 'duration', 'calendar'],
    relatedToolIds: ['age-calculator', 'exam-countdown'],
    priority: 'P1',
    status: 'live',
    featured: false,
    seo: {
      title: 'Date Difference Calculator — DailyEase',
      description: 'Calculate total days and weeks between two dates.',
    },
  },
  {
    id: 'word-counter',
    name: 'Word Counter',
    categoryId: 'create-convert',
    shortDescription: 'Count words, characters, sentences, paragraphs, and estimated reading time.',
    keywords: ['word', 'character', 'counter', 'text', 'reading time'],
    relatedToolIds: ['text-utilities'],
    priority: 'P1',
    status: 'live',
    featured: false,
    seo: {
      title: 'Word & Character Counter — DailyEase',
      description: 'Count words, characters, sentences, paragraphs, and reading time.',
    },
  },
  {
    id: 'text-utilities',
    name: 'Text Utilities',
    categoryId: 'create-convert',
    shortDescription: 'Convert text case (UPPER, lower, Title, slug-case), clean spaces, and reverse text.',
    keywords: ['text', 'case', 'uppercase', 'lowercase', 'slug'],
    relatedToolIds: ['word-counter'],
    priority: 'P1',
    status: 'live',
    featured: false,
    seo: {
      title: 'Text Utilities — DailyEase',
      description: 'Transform text case, clean extra spaces, and generate URL slugs.',
    },
  },
  {
    id: 'qr-code-generator',
    name: 'QR Code Generator',
    categoryId: 'create-convert',
    shortDescription: 'Generate a downloadable SVG QR-style code locally in your browser.',
    keywords: ['qr', 'code', 'svg', 'generator', 'link'],
    relatedToolIds: ['text-utilities'],
    priority: 'P1',
    status: 'live',
    featured: false,
    seo: {
      title: 'QR Code Generator — DailyEase',
      description: 'Generate downloadable SVG codes locally in your browser.',
    },
  },
  {
    id: 'jpg-to-pdf',
    name: 'JPG to PDF',
    categoryId: 'create-convert',
    shortDescription: 'Combine JPG and PNG images into a PDF locally in your browser with A4, Letter, or original page sizes.',
    keywords: ['jpg to pdf', 'image to pdf', 'png to pdf', 'pdf creator'],
    relatedToolIds: ['pdf-compressor', 'pdf-merger', 'image-compressor'],
    priority: 'P0',
    status: 'live',
    featured: false,
    seo: {
      title: 'JPG to PDF Converter Online — DailyEase',
      description: 'Convert JPG and PNG images into a single PDF locally in your browser with page reordering, A4/Letter sizes, and zero uploads.',
    },
  },
  {
    id: 'pdf-compressor',
    name: 'PDF Compressor',
    categoryId: 'create-convert',
    shortDescription: 'Optimize PDF object streams locally in your browser and verify actual size savings.',
    keywords: ['pdf compressor', 'compress pdf', 'reduce pdf size', 'optimize pdf'],
    relatedToolIds: ['jpg-to-pdf', 'pdf-merger', 'pdf-splitter'],
    priority: 'P0',
    status: 'live',
    featured: false,
    seo: {
      title: 'PDF Compressor Online — DailyEase',
      description: 'Optimize PDF files locally in your browser using object-stream compression with transparent size comparison and zero uploads.',
    },
  },
  {
    id: 'pdf-merger',
    name: 'PDF Merger',
    categoryId: 'create-convert',
    shortDescription: 'Combine and reorder multiple PDF files into one document locally in your browser.',
    keywords: ['merge pdf', 'combine pdf', 'pdf merger', 'join pdf'],
    relatedToolIds: ['pdf-splitter', 'pdf-compressor', 'jpg-to-pdf'],
    priority: 'P1',
    status: 'live',
    featured: false,
    seo: {
      title: 'PDF Merger Online — DailyEase',
      description: 'Merge and reorder multiple PDF documents into one file locally in your browser with zero uploads.',
    },
  },
  {
    id: 'pdf-splitter',
    name: 'PDF Splitter',
    categoryId: 'create-convert',
    shortDescription: 'Extract specific pages or page ranges from a PDF locally in your browser.',
    keywords: ['split pdf', 'extract pdf pages', 'pdf splitter'],
    relatedToolIds: ['pdf-merger', 'pdf-to-jpg', 'pdf-compressor'],
    priority: 'P1',
    status: 'live',
    featured: false,
    seo: {
      title: 'PDF Splitter Online — DailyEase',
      description: 'Extract selected pages or page ranges from any PDF locally in your browser without uploading files.',
    },
  },
  {
    id: 'pdf-to-jpg',
    name: 'PDF to JPG',
    categoryId: 'create-convert',
    shortDescription: 'Render PDF pages into downloadable JPG or PNG images locally in your browser.',
    keywords: ['pdf to jpg', 'pdf to image', 'pdf to png', 'render pdf'],
    relatedToolIds: ['jpg-to-pdf', 'pdf-splitter', 'image-compressor'],
    priority: 'P2',
    status: 'live',
    featured: false,
    seo: {
      title: 'PDF to JPG Converter Online — DailyEase',
      description: 'Convert PDF pages to JPG or PNG images locally in your browser with adjustable quality and zero uploads.',
    },
  },
  {
    id: 'exam-document-studio',
    name: 'Exam Document Studio',
    categoryId: 'create-convert',
    shortDescription: 'Prepare and validate passport photos and signatures for UPSC, NTA, and SSC forms locally in your browser.',
    keywords: ['exam', 'upsc', 'ssc', 'nta', 'neet', 'jee', 'photo', 'signature'],
    relatedToolIds: ['image-compressor', 'image-resizer'],
    priority: 'P1',
    status: 'live',
    featured: false,
    seo: {
      title: 'Exam Document Studio (UPSC, NTA, SSC) — DailyEase',
      description: 'Prepare and validate exam photos and signatures for UPSC, NTA (JEE/NEET), and SSC applications locally in your browser.',
    },
  },
  {
    id: 'image-resizer',
    name: 'Image Resizer',
    categoryId: 'create-convert',
    shortDescription: 'Resize PNG, JPEG, or WebP images to exact pixel dimensions or percentages locally in your browser.',
    keywords: ['image', 'resizer', 'resize', 'dimensions', 'aspect ratio'],
    relatedToolIds: ['image-compressor', 'qr-code-generator', 'unit-converter'],
    priority: 'P1',
    status: 'live',
    featured: false,
    seo: {
      title: 'Image Resizer Online — DailyEase',
      description: 'Resize JPG, PNG, and WebP images to exact width, height, or percentage locally in your browser with aspect-ratio lock and zero uploads.',
    },
  },
  {
    id: 'image-compressor',
    name: 'Image Compressor',
    categoryId: 'create-convert',
    shortDescription: 'Compress and resize PNG, JPEG, or WebP images locally in your browser.',
    keywords: ['image', 'compress', 'resize', 'jpeg', 'photo'],
    relatedToolIds: ['unit-converter'],
    priority: 'P1',
    status: 'live',
    featured: false,
    seo: {
      title: 'Image Compressor — DailyEase',
      description: 'Compress and resize images locally in your browser without uploading.',
    },
  },
  // Personal Productivity
  {
    id: 'todo-list',
    name: 'To-Do List',
    categoryId: 'personal-productivity',
    shortDescription: 'Simple, private, local-first task list stored in your browser.',
    keywords: ['todo', 'tasks', 'checklist', 'productivity'],
    relatedToolIds: ['habit-tracker', 'deadline-planner'],
    priority: 'P1',
    status: 'live',
    featured: false,
    seo: {
      title: 'To-Do List — DailyEase',
      description: 'Simple, private, local-first to-do list stored in your browser.',
    },
  },
  {
    id: 'habit-tracker',
    name: 'Habit Tracker',
    categoryId: 'personal-productivity',
    shortDescription: 'Track daily habits and streaks locally without an account.',
    keywords: ['habit', 'streak', 'daily', 'tracker'],
    relatedToolIds: ['todo-list', 'deadline-planner'],
    priority: 'P1',
    status: 'live',
    featured: false,
    seo: {
      title: 'Habit Tracker — DailyEase',
      description: 'Track daily habits and streaks locally in your browser.',
    },
  },
  {
    id: 'deadline-planner',
    name: 'Deadline Planner',
    categoryId: 'personal-productivity',
    shortDescription: 'Track upcoming deadlines sorted by due date with days-remaining counters.',
    keywords: ['deadline', 'planner', 'due date', 'tasks'],
    relatedToolIds: ['todo-list', 'exam-countdown'],
    priority: 'P1',
    status: 'live',
    featured: false,
    seo: {
      title: 'Deadline Planner — DailyEase',
      description: 'Track upcoming deadlines and days remaining locally.',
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
