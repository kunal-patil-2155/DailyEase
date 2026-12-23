/**
 * Original educational content, worked examples, formulas, and FAQs for all 8 P0 tools.
 * Every formula, input instruction, and worked example matches src/lib/calculators/*.js.
 */

export const TOOL_CONTENT = {
  'emi-calculator': {
    overview:
      'The EMI Calculator computes the fixed monthly Equated Monthly Installment (EMI) for a reducing-balance loan, along with total interest payable and total repayment over the loan tenure.',
    whenToUse: [
      'Comparing monthly outgo on home loans, car loans, education loans, or personal loans before applying.',
      'Checking how extending or shortening tenure changes total interest paid over the life of a loan.',
      'Testing 0% interest EMI offers (no-cost EMI splits) against standard interest-bearing loans.',
    ],
    howToUse:
      'Enter the loan principal in INR (₹), the annual interest rate (% p.a.), and the loan tenure in either Years or Months. Select Calculate EMI to view your monthly instalment and principal-vs-interest breakdown.',
    resultExplanation:
      'Monthly EMI shows what you pay each month. Principal Amount and Total Interest Payable show both the rupee amount and percentage share of your Total Repayment, helping you see how much extra the borrowing costs beyond the original principal.',
    formula:
      'EMI = P × r × (1 + r)^n / ((1 + r)^n - 1), where P is principal, r = annualRate / 12 / 100, and n is total monthly instalments. When annualRate is 0%, EMI = P / n.',
    assumptions:
      'Uses standard reducing-balance monthly compounding. Processing fees, GST on fees, insurance, late penalties, and prepayments are not included.',
    examples: [
      {
        title: 'Home Loan Example (20 Years)',
        details:
          'A ₹10,00,000 loan at 8.5% p.a. for 20 years (240 months) gives a monthly EMI of ₹8,678.23. Total repayment is ₹20,82,775.77, of which ₹10,82,775.77 (51.99%) is interest.',
      },
      {
        title: 'Short-Tenure Auto/Personal Loan (3 Years)',
        details:
          'A ₹5,00,000 loan at 12% p.a. for 3 years (36 months) gives a monthly EMI of ₹16,607.15 and total interest of ₹97,857.58 (16.37% of total repayment).',
      },
    ],
    faqs: [
      {
        q: 'How do interest rate and loan tenure affect my EMI?',
        a: 'A higher interest rate increases both your monthly EMI and total interest. A longer tenure lowers your monthly EMI, but increases total interest because interest accrues over more months.',
      },
      {
        q: 'Does this calculator support 0% interest EMI plans?',
        a: 'Yes. Entering 0 as the annual interest rate divides the principal equally across the selected number of months with zero interest.',
      },
      {
        q: 'Are bank processing fees or prepayment charges included?',
        a: 'No. This calculator models pure principal and reducing-balance interest. Check your lender’s schedule for processing fees, insurance, or foreclosure charges.',
      },
      {
        q: 'What is the maximum tenure supported?',
        a: 'You can calculate tenures from 1 month up to 600 months (50 years).',
      },
    ],
    contextualLinks: [
      { label: 'Calculate GST on loan or service fees', href: '/tools/gst-calculator/' },
      { label: 'Compare interest share with the Percentage Calculator', href: '/tools/percentage-calculator/' },
      { label: 'Explore all Money & Finance tools', href: '/category/money-finance/' },
      { label: 'Read: How EMI Works in India', href: '/guides/how-emi-works-in-india/' },
    ],
  },

  'gst-calculator': {
    overview:
      'The GST Calculator adds Goods and Services Tax to a net price (Exclusive) or extracts the tax component from a final GST-inclusive price (Inclusive), splitting the tax into CGST + SGST or IGST.',
    whenToUse: [
      'Preparing invoices for intra-state clients (CGST + SGST) or inter-state clients (IGST).',
      'Extracting the base taxable value and GST component from a GST-inclusive retail bill.',
      'Checking quick totals across common Indian tax slabs (5%, 12%, 18%, 28%) or custom rates.',
    ],
    howToUse:
      'Select Add GST (Exclusive) or Remove GST (Inclusive), enter the amount in ₹, choose a preset or enter your GST percentage, and select Intra-state (CGST + SGST) or Inter-state (IGST).',
    resultExplanation:
      'Final Amount shows the total payable including GST. Original / Net Taxable Value is the pre-tax base, Total GST is the tax portion, and the breakdown shows either an equal 50/50 split between CGST and SGST (intra-state) or 100% IGST (inter-state).',
    formula:
      'Exclusive: GST = Amount × (Rate / 100), Total = Amount + GST. Inclusive: Net = Amount / (1 + Rate / 100), GST = Amount - Net. Intra-state: CGST = SGST = GST / 2; Inter-state: IGST = GST.',
    assumptions:
      'Tax is computed strictly from the rate you enter. This calculator does not determine the legally applicable GST slab, HSN/SAC classification, or cess for any product or service.',
    examples: [
      {
        title: 'Exclusive Intra-State Service Invoice (18% GST)',
        details:
          'Adding 18% GST to a ₹1,000 base fee yields ₹90 CGST + ₹90 SGST = ₹180 total GST, making the final invoice ₹1,180.',
      },
      {
        title: 'Inclusive Inter-State Bill Extraction (28% GST)',
        details:
          'Removing 28% GST from a ₹12,800 inclusive price gives a net taxable value of ₹10,000 and IGST of ₹2,800.',
      },
    ],
    faqs: [
      {
        q: 'How do I extract GST from a GST-inclusive price?',
        a: 'Switch to "Remove GST (Inclusive)" and enter the final billed price. The calculator divides by (1 + Rate / 100) rather than subtracting a flat percentage, which gives the exact pre-tax amount.',
      },
      {
        q: 'What is the difference between CGST + SGST and IGST?',
        a: 'For intra-state supplies (buyer and seller in the same state), GST is split equally into Central GST (CGST) and State GST (SGST). For inter-state supplies, Integrated GST (IGST) equals the full GST amount.',
      },
      {
        q: 'Does this tool tell me which GST rate applies to my product?',
        a: 'No. Always verify applicable GST slabs, exemptions, or cess with official GST Council notifications or a qualified tax advisor.',
      },
      {
        q: 'Can I enter a custom GST percentage such as 3% or 0%?',
        a: 'Yes. In addition to the 5%, 12%, 18%, and 28% quick buttons, you can type any rate between 0% and 100%.',
      },
    ],
    contextualLinks: [
      { label: 'Apply pre-tax discounts with the Discount Calculator', href: '/tools/discount-calculator/' },
      { label: 'Compute markups with the Percentage Calculator', href: '/tools/percentage-calculator/' },
      { label: 'Calculate monthly financing with the EMI Calculator', href: '/tools/emi-calculator/' },
      { label: 'Read: Understanding GST in India', href: '/guides/understanding-gst-in-india/' },
    ],
  },

  'percentage-calculator': {
    overview:
      'The Percentage Calculator solves three everyday percentage questions in one place: finding X% of a number, finding what percentage X is of Y, and calculating percentage increase or decrease.',
    whenToUse: [
      'Calculating exam marks percentages, budget allocations, tips, or commission shares.',
      'Measuring price hikes, salary increments, or expense reductions between an old and new figure.',
      'Checking proportional shares in bills or financial comparisons.',
    ],
    howToUse:
      'Choose one of the three calculation modes from the dropdown. Input labels update automatically for X and Y. Enter both values and select Calculate.',
    resultExplanation:
      'In "X% of Y" mode, the result is a number. In "X is what % of Y" mode, the result is a percentage share. In "Percentage change" mode, you see the percentage change, absolute difference, and whether the change is an increase, decrease, or no change.',
    formula:
      'X% of Y: (X / 100) × Y. X is what % of Y: (X / Y) × 100. Percentage change: ((Y - X) / |X|) × 100.',
    assumptions:
      'Division by zero is prevented when Y is 0 in share mode or when starting value X is 0 in change mode.',
    examples: [
      {
        title: 'Marks Percentage (Share Mode)',
        details:
          'Scoring 425 marks out of 500 ("X is what % of Y") gives 85%.',
      },
      {
        title: 'Price Increase Comparison (Change Mode)',
        details:
          'A subscription rising from ₹200 to ₹250 is a 25% increase (difference of +50).',
      },
    ],
    faqs: [
      {
        q: 'Why does percentage change divide by |X| instead of X?',
        a: 'Dividing by the absolute starting value ensures that moving from a negative number such as -50 to -25 (an increase of +25) correctly displays as a +50% increase.',
      },
      {
        q: 'What happens if the denominator or starting value is 0?',
        a: 'Because division by zero is mathematically undefined, the calculator displays an inline validation message instead of returning Infinity or NaN.',
      },
      {
        q: 'Can I enter decimal values like 12.5% or ₹199.50?',
        a: 'Yes, all modes accept decimal inputs.',
      },
    ],
    contextualLinks: [
      { label: 'Calculate sale savings with the Discount Calculator', href: '/tools/discount-calculator/' },
      { label: 'Split or add tax with the GST Calculator', href: '/tools/gst-calculator/' },
      { label: 'Calculate credit-weighted grades in the CGPA Calculator', href: '/tools/cgpa-calculator/' },
    ],
  },

  'discount-calculator': {
    overview:
      'The Discount Calculator works in two directions: calculate the final selling price and savings from a discount percentage, or reverse-calculate the exact discount percentage from an original and final price.',
    whenToUse: [
      'Checking final checkout prices during festive or seasonal retail sales.',
      'Verifying whether a "flat off" price tag matches the advertised discount percentage.',
      'Comparing real savings across multiple product offers.',
    ],
    howToUse:
      'Pick "Find Final Price" to enter Original Price and Discount %, or pick "Find Discount %" to enter Original Price and Final Selling Price.',
    resultExplanation:
      'The highlight card shows your primary answer (Final Selling Price or Discount Percentage), while the breakdown lists Original Price, Total Savings, and Discount Percentage together.',
    formula:
      'Find Final Price: Discount = Original × (Discount % / 100); Final = Original - Discount. Find Discount %: Discount = Original - Final; Discount % = (Discount / Original) × 100.',
    assumptions:
      'Models a single-tier discount before applicable taxes such as GST. In reverse mode, final price cannot exceed original price.',
    examples: [
      {
        title: 'Festive Sale Price Check',
        details:
          'A ₹2,000 jacket with a 25% discount saves ₹500 and costs ₹1,500 before tax.',
      },
      {
        title: 'Reverse Discount Percentage Check',
        details:
          'An item marked down from ₹1,200 to ₹900 represents ₹300 savings, which is a 25% discount.',
      },
    ],
    faqs: [
      {
        q: 'Does this calculator apply GST after the discount?',
        a: 'No, it computes single-tier discounts before taxes. If GST applies on the discounted price, pass the final price into our GST Calculator.',
      },
      {
        q: 'Can I calculate a 0% or 100% discount?',
        a: 'Yes. A 0% discount leaves the price unchanged, and a 100% discount yields a final price of ₹0.',
      },
      {
        q: 'Why can’t final price be higher than original price?',
        a: 'If the final price exceeds the original price, that is a price markup rather than a discount. Use the Percentage Calculator’s change mode for markups.',
      },
    ],
    contextualLinks: [
      { label: 'Add GST to your discounted price with the GST Calculator', href: '/tools/gst-calculator/' },
      { label: 'Calculate markups with the Percentage Calculator', href: '/tools/percentage-calculator/' },
      { label: 'Estimate loan payments with the EMI Calculator', href: '/tools/emi-calculator/' },
    ],
  },

  'attendance-calculator': {
    overview:
      'The Attendance Calculator shows your current attendance percentage and tells you either how many consecutive classes you must attend to reach your target or how many upcoming classes you can safely miss.',
    whenToUse: [
      'Checking mid-semester standing before internal exams or hall-ticket cutoffs.',
      'Planning medical, placement, or travel leave without dropping below your target percentage.',
      'Testing different institutional attendance cutoffs such as 75%, 80%, or 85%.',
    ],
    howToUse:
      'Enter Classes Attended, Total Classes Conducted so far, and your Target Attendance % (defaults to 75%, editable to any value between 1% and 99.9%).',
    resultExplanation:
      'Current Attendance shows your exact percentage so far. A clear status banner tells you whether you are below target (and exact consecutive classes needed) or on track (and maximum upcoming classes you can miss).',
    formula:
      'Attendance % = (Attended / Total) × 100. If below target T: Needed = ceil((T × Total - 100 × Attended) / (100 - T)). If at/above target: Can Miss = floor((100 × Attended - T × Total) / T).',
    assumptions:
      'Assumes each upcoming class counts as 1 conducted class. 75% is provided only as an editable default—attendance rules differ across Indian universities, colleges, and boards, and 75% is not a universal legal rule.',
    examples: [
      {
        title: 'Catching Up to a 75% Target',
        details:
          'If you attended 30 out of 45 classes (66.67%), you need to attend 15 consecutive classes (making 45 / 60) to reach 75%.',
      },
      {
        title: 'Checking Buffer Above Target',
        details:
          'If you attended 40 out of 45 classes (88.89%) with a 75% target, you can miss up to 8 classes (40 / 53 = 75.47%) and still stay above 75%.',
      },
    ],
    faqs: [
      {
        q: 'Is 75% attendance mandatory everywhere in India?',
        a: 'No. While many colleges use 75% as a guideline, specific thresholds (such as 65%, 75%, 80%, or 85%) and condonation rules vary by university and department. Always edit the target field to match your institution’s rule.',
      },
      {
        q: 'Why can’t attended classes exceed total classes?',
        a: 'You cannot attend more classes than were actually conducted, so the calculator rejects invalid counts where attended > total.',
      },
      {
        q: 'What if I have 0 attended classes so far?',
        a: 'As long as at least 1 class has been conducted (total ≥ 1), 0 attended classes calculates cleanly as 0% and tells you how many classes are needed.',
      },
    ],
    contextualLinks: [
      { label: 'Calculate semester grades in the CGPA Calculator', href: '/tools/cgpa-calculator/' },
      { label: 'Compute subject mark shares in the Percentage Calculator', href: '/tools/percentage-calculator/' },
      { label: 'Explore all Student Life tools', href: '/category/student-life/' },
      { label: 'Read: College Attendance and CGPA Guide', href: '/guides/college-attendance-and-cgpa-guide/' },
    ],
  },

  'cgpa-calculator': {
    overview:
      'The CGPA Calculator computes your credit-weighted Cumulative Grade Point Average across subjects or semesters on a configurable grading scale (10-point Indian default or 4-point scale).',
    whenToUse: [
      'Calculating SGPA across subjects in a semester using subject credits.',
      'Combining multiple semester GPAs and semester credit totals to get your overall CGPA.',
      'Checking how adding a high-credit course impacts your cumulative GPA.',
    ],
    howToUse:
      'Choose your Grading Scale (10-point default or 4-point), enter Grade Points and Credits for each subject or semester, use + Add Row or Remove as needed, and optionally supply your university’s official percentage conversion multiplier.',
    resultExplanation:
      'Weighted CGPA displays your score out of the chosen scale alongside Total Credits and row count. If you entered a custom percentage multiplier, Estimated % appears as an additional row.',
    formula: 'CGPA = Sum(Grade Point × Credit) / Sum(Credits).',
    assumptions:
      'No universal CGPA-to-percentage conversion formula exists across Indian universities (some use ×9.5, ×10, or offset formulas like (CGPA - 0.75) × 10). Percentage conversion is shown only if you enter your own multiplier.',
    examples: [
      {
        title: '10-Point Credit-Weighted Example',
        details:
          'Subject 1 with Grade Point 9 (4 credits) and Subject 2 with Grade Point 8 (3 credits) give (9×4 + 8×3) / (4 + 3) = 60 / 7 = 8.57 CGPA.',
      },
      {
        title: '4-Point Scale Example',
        details:
          'Courses with 3.5 (3 credits) and 4.0 (4 credits) give 26.5 / 7 = 3.79 CGPA on a 4-point scale.',
      },
    ],
    faqs: [
      {
        q: 'Why does credit weighting matter instead of a simple average?',
        a: 'A 4-credit core subject contributes twice as much to your CGPA as a 2-credit lab or elective. Credit weighting reflects your university transcript accurately.',
      },
      {
        q: 'Why isn’t a default CGPA-to-percentage formula applied automatically?',
        a: 'Because Indian universities and boards (CBSE, AICTE, VTU, Mumbai University, Anna University, etc.) use different official formulas. Enter a multiplier only if your university uses a direct multiplier.',
      },
      {
        q: 'Can I enter semester SGPAs instead of individual subjects?',
        a: 'Yes. Enter each semester’s SGPA as the Grade Point and that semester’s total credits as Credits.',
      },
    ],
    contextualLinks: [
      { label: 'Plan class attendance with the Attendance Calculator', href: '/tools/attendance-calculator/' },
      { label: 'Check percentage scores with the Percentage Calculator', href: '/tools/percentage-calculator/' },
      { label: 'Explore all Student Life tools', href: '/category/student-life/' },
      { label: 'Read: College Attendance and CGPA Guide', href: '/guides/college-attendance-and-cgpa-guide/' },
    ],
  },

  'fuel-cost-calculator': {
    overview:
      'The Fuel Cost Calculator estimates total fuel required, total fuel expense in INR, cost per kilometre, and cost split per passenger for one-way or round-trip journeys.',
    whenToUse: [
      'Budgeting weekend road trips or highway drives across India.',
      'Splitting petrol or diesel expenses fairly among friends or carpool passengers.',
      'Comparing fuel cost per km between two-wheelers and cars before commuting.',
    ],
    howToUse:
      'Enter one-way trip distance in kilometres, your vehicle’s average mileage (km/L), the local fuel price per litre (₹), number of passengers, and select One-Way or Round Trip.',
    resultExplanation:
      'Estimated Total Fuel Cost is highlighted at the top, followed by Total Distance (doubled automatically for Round Trip), Fuel Required (in litres), Cost per Person, and Cost per Kilometre.',
    formula:
      'Fuel Required (L) = Effective Distance / Mileage; Total Cost = Fuel Required × Fuel Price; Cost per Person = Total Cost / Passengers; Cost per km = Total Cost / Effective Distance.',
    assumptions:
      'Assumes steady average mileage and uses your entered fuel price (live station prices are not fetched). Toll charges, parking, and driver allowances are excluded.',
    examples: [
      {
        title: 'Weekend Highway Road Trip (Split 4 Ways)',
        details:
          'A 300 km one-way trip at 15 km/L and ₹100/L uses 20 L of fuel costing ₹2,000 total, or ₹500 per person across 4 passengers (₹6.67/km).',
      },
      {
        title: 'Round-Trip Commute Check',
        details:
          'Selecting Round Trip on the same 300 km route doubles effective distance to 600 km, requiring 40 L and ₹4,000 total.',
      },
    ],
    faqs: [
      {
        q: 'Why do I have to enter the fuel price manually?',
        a: 'Petrol and diesel prices vary daily across Indian cities and states. Entering your local pump price keeps calculations accurate and 100% offline without external APIs.',
      },
      {
        q: 'Can I use decimal values for distance and mileage?',
        a: 'Yes, decimal values like 125.5 km or 18.5 km/L are supported, while passenger count must be a whole number of 1 or more.',
      },
      {
        q: 'How do I convert miles per gallon or miles to km first?',
        a: 'Use our Unit Converter to convert miles to kilometres before estimating fuel costs.',
      },
    ],
    contextualLinks: [
      { label: 'Convert miles, km, or litres in the Unit Converter', href: '/tools/unit-converter/' },
      { label: 'Calculate percentage trip savings in the Percentage Calculator', href: '/tools/percentage-calculator/' },
      { label: 'Explore Travel & Vehicle tools', href: '/category/travel-vehicle/' },
    ],
  },

  'unit-converter': {
    overview:
      'The Unit Converter provides instant, offline conversions across six everyday measurement categories: Length, Weight / Mass, Temperature, Area, Volume, and Speed.',
    whenToUse: [
      'Converting property measurements between square feet, square yards, acres, hectares, and square metres.',
      'Switching recipes, parcels, or luggage weights between grams, kilograms, ounces, and pounds.',
      'Converting weather temperatures (°C, °F, K) or travel speeds (km/h, mph, m/s) offline.',
    ],
    howToUse:
      'Select a measurement Category, enter the numeric value, and choose From and To units. Results update as you type; use Swap Units to reverse the conversion.',
    resultExplanation:
      'The result panel displays the source value and converted output rounded cleanly up to 6 significant decimal places without unnecessary trailing zeros.',
    formula:
      'Linear categories: result = value × factor(fromUnit) / factor(toUnit). Temperature: converts via Celsius offsets (C = (F - 32) × 5/9; K = C + 273.15).',
    assumptions:
      'Runs completely offline with standard SI and US customary conversion factors. Kelvin values below 0 K (absolute zero) are rejected.',
    examples: [
      {
        title: 'Real Estate & Land Area Conversion',
        details: '1 Acre converts to 4,046.856422 Square Metres (m²).',
      },
      {
        title: 'Temperature & Speed Examples',
        details:
          '100 °C equals 212 °F; 0 °C equals 273.15 K; 36 km/h equals 10 m/s.',
      },
    ],
    faqs: [
      {
        q: 'Why is temperature conversion handled differently from length or weight?',
        a: 'Length, weight, area, volume, and speed share a zero point (0 m = 0 km), so they convert by multiplication. Celsius, Fahrenheit, and Kelvin have different zero points, requiring both scaling and offset adjustments.',
      },
      {
        q: 'Does the Unit Converter work without an internet connection once loaded?',
        a: 'Yes. All conversion factors and temperature formulas run locally in your browser without external APIs.',
      },
      {
        q: 'Which categories and units are currently supported?',
        a: 'Length (mm, cm, m, km, in, ft, yd, mi), Weight (mg, g, kg, t, oz, lb), Temperature (°C, °F, K), Area (m², km², sq ft, sq yd, acre, hectare), Volume (mL, L, m³, fl oz, gal), and Speed (m/s, km/h, mph).',
      },
    ],
    contextualLinks: [
      { label: 'Plan road trips with the Fuel Cost Calculator', href: '/tools/fuel-cost-calculator/' },
      { label: 'Calculate ratios with the Percentage Calculator', href: '/tools/percentage-calculator/' },
      { label: 'Explore Create & Convert tools', href: '/category/create-convert/' },
    ],
  },
  'exam-document-studio': {
    whatItDoes:
      'Prepares and validates passport photographs and signatures against documented UPSC, NTA (JEE Main / NEET UG), and SSC specifications locally in your browser.',
    whenToUse: [
      'Preparing application photos and signatures before uploading to UPSC, NTA, or SSC portals.',
    ],
    howToUse: [
      'Select your examination and document type, review the official requirements, upload your image, and click Prepare & Validate.',
    ],
    resultExplanation:
      'Outputs a JPEG resized and compressed to the exam target with an automated technical check against KB and pixel bounds.',
    assumptions: [
      'Technical validation checks dimensions, format, and KB size; always verify the current Information Bulletin and final portal preview.',
    ],
    examples: [
      {
        title: 'Preparing a UPSC Passport Photo',
        inputs: 'Exam: UPSC | Document: Passport Photograph',
        result: 'Outputs 500×500 px JPEG within 20–200 KB.',
      },
    ],
    faqs: [
      {
        q: 'Are my exam documents uploaded to any server?',
        a: 'No. All resizing, compression, and validation run 100% locally in your browser.',
      },
    ],
    contextualLinks: [
      { label: 'Compress any image to a custom KB target in Image Compressor', href: '/tools/image-compressor/' },
      { label: 'Resize custom pixel dimensions in Image Resizer', href: '/tools/image-resizer/' },
    ],
  },
  'jpg-to-pdf': {
    whatItDoes: 'Combines one or more JPG or PNG images into a single PDF document locally in your browser.',
    whenToUse: ['Creating a single PDF of scanned certificates, mark sheets, or receipts.'],
    howToUse: ['Upload JPG/PNG images, reorder if needed, choose A4/Letter/Original, and click Create PDF.'],
    resultExplanation: 'Generates a validated PDF file with page count and file size.',
    assumptions: ['All processing runs locally in your browser; no images are uploaded.'],
    examples: [{ title: '2-page A4 Portrait PDF', inputs: '2 JPGs | Size: A4 | Portrait', result: 'Generates a 2-page PDF ready to download.' }],
    faqs: [{ q: 'Are my images uploaded to a server?', a: 'No. PDF creation runs 100% locally in your browser.' }],
    contextualLinks: [{ label: 'Optimize PDF size in PDF Compressor', href: '/tools/pdf-compressor/' }],
  },
  'pdf-compressor': {
    whatItDoes: 'Optimizes PDF files locally in your browser using lossless object-stream compression.',
    whenToUse: ['Reducing overhead on unoptimized PDFs without blurring text or vector graphics.'],
    howToUse: ['Upload a PDF and click Optimize PDF to compare original vs. output size.'],
    resultExplanation: 'Reports actual output size and percentage saved; if the PDF is already compact, it tells you honestly.',
    assumptions: ['Lossless object-stream optimization does not re-compress embedded raster images.'],
    examples: [{ title: 'Optimizing an unoptimized PDF', inputs: 'PDF file', result: 'Shows exact output KB and % saved.' }],
    faqs: [{ q: 'Why did my PDF size barely change?', a: 'If a PDF already uses compressed streams or large embedded photos, lossless rewrite cannot shrink it further.' }],
    contextualLinks: [{ label: 'Merge PDFs in PDF Merger', href: '/tools/pdf-merger/' }],
  },
  'pdf-merger': {
    whatItDoes: 'Combines and reorders multiple PDF files into a single PDF locally in your browser.',
    whenToUse: ['Joining application forms, ID proofs, and mark sheets into one PDF.'],
    howToUse: ['Select 2 or more PDFs, reorder with ↑, and click Merge PDFs.'],
    resultExplanation: 'Outputs a single merged PDF with total page count and size.',
    assumptions: ['Runs 100% locally; encrypted PDFs cannot be merged without decryption.'],
    examples: [{ title: 'Merging 2 PDFs', inputs: '2 PDF files', result: 'Single combined PDF.' }],
    faqs: [{ q: 'Is there a server upload limit?', a: 'No server is used; everything runs in your browser.' }],
    contextualLinks: [{ label: 'Extract specific pages in PDF Splitter', href: '/tools/pdf-splitter/' }],
  },
  'pdf-splitter': {
    whatItDoes: 'Extracts specific pages or page ranges (such as 1, 3-5) from a PDF locally in your browser.',
    whenToUse: ['Pulling out only the relevant pages from a multi-page document.'],
    howToUse: ['Upload a PDF, enter page numbers/ranges, and click Extract Pages.'],
    resultExplanation: 'Generates a new PDF containing only the selected pages.',
    assumptions: ['Page numbers are 1-based; runs 100% locally.'],
    examples: [{ title: 'Extracting pages 1 and 3–5', inputs: 'Range: 1, 3-5', result: '4-page extracted PDF.' }],
    faqs: [{ q: 'Does this modify my original PDF?', a: 'No, your original file remains untouched.' }],
    contextualLinks: [{ label: 'Convert PDF pages to images in PDF to JPG', href: '/tools/pdf-to-jpg/' }],
  },
  'pdf-to-jpg': {
    whatItDoes: 'Renders PDF pages into downloadable JPG or PNG images locally in your browser.',
    whenToUse: ['Converting PDF pages into images for forms or previews.'],
    howToUse: ['Upload a PDF, choose JPG or PNG and quality, and click Convert Pages.'],
    resultExplanation: 'Displays each rendered page with its file size and download button.',
    assumptions: ['Runs 100% locally using Mozilla PDF.js.'],
    examples: [{ title: 'Converting a 2-page PDF to JPG', inputs: 'Format: JPG | Quality: 0.9', result: '2 downloadable JPG images.' }],
    faqs: [{ q: 'Are my PDFs uploaded?', a: 'No, rendering happens locally in your browser.' }],
    contextualLinks: [{ label: 'Combine images back into PDF in JPG to PDF', href: '/tools/jpg-to-pdf/' }],
  },
  'sip-calculator': {
    whatItDoes:
      'Estimates the future value of a Systematic Investment Plan (SIP) using monthly compounding, showing total invested amount, estimated returns, and maturity value.',
    whenToUse: [
      'Planning monthly mutual fund investments for long-term goals like retirement or education.',
      'Comparing how different expected annual return rates or tenures affect corpus growth.',
    ],
    howToUse: [
      'Enter your monthly SIP investment amount in INR.',
      'Enter the expected annual return rate (%) and investment tenure in years.',
      'Review the total invested amount, estimated wealth gain, and final maturity value.',
    ],
    resultExplanation:
      'Total Invested is Monthly SIP × Months. Maturity Value uses the standard future-value-of-annuity-due formula assuming monthly compounding.',
    formula: 'FV = P × [((1 + i)^n - 1) / i] × (1 + i), where i = annual rate / 12 / 100 and n = months',
    assumptions: [
      'Assumes a constant rate of return compounded monthly; actual mutual fund returns vary with market performance.',
      'Does not deduct exit loads, expense ratios, or capital gains taxes.',
    ],
    examples: [
      {
        title: '₹5,000 monthly SIP for 10 years at 12% p.a.',
        inputs: 'Monthly SIP: ₹5,000 | Expected Return: 12% | Tenure: 10 years',
        result: 'Total Invested: ₹6,00,000 | Est. Returns: ₹5,61,695 | Maturity Value: ₹11,61,695',
      },
    ],
    faqs: [
      {
        q: 'Does this SIP calculator guarantee mutual fund returns?',
        a: 'No. Mutual fund returns are market-linked. The calculator projects growth based on the expected annual return rate you enter.',
      },
      {
        q: 'Are taxes or expense ratios included?',
        a: 'No. Long-term or short-term capital gains tax and fund expense ratios are not deducted from the projected value.',
      },
    ],
    contextualLinks: [
      { label: 'Compare with lump-sum growth in Compound Interest Calculator', href: '/tools/compound-interest-calculator/' },
      { label: 'Compare with Fixed Deposit returns in FD Calculator', href: '/tools/fd-calculator/' },
    ],
  },
  'fd-calculator': {
    whatItDoes:
      'Calculates Fixed Deposit (FD) maturity amount and total interest earned using quarterly compounding, which is standard for most Indian banks.',
    whenToUse: [
      'Estimating returns before booking a bank or post-office fixed deposit.',
      'Comparing interest earned across different tenures and deposit amounts.',
    ],
    howToUse: [
      'Enter the principal deposit amount in INR.',
      'Enter the annual interest rate (%) and tenure in years.',
    ],
    resultExplanation:
      'Maturity Amount is the sum of your principal and compounded interest. Interest Earned is Maturity Amount minus Principal.',
    formula: 'A = P × (1 + r / 4)^(4 × t), where r = annual rate / 100 and t = tenure in years',
    assumptions: [
      'Assumes quarterly compounding without premature withdrawal penalties.',
      'TDS (Tax Deducted at Source) is not deducted from the displayed maturity amount.',
    ],
    examples: [
      {
        title: '₹1,00,000 FD for 3 years at 7% p.a.',
        inputs: 'Principal: ₹1,00,000 | Rate: 7% | Tenure: 3 years',
        result: 'Maturity Amount: ₹1,23,144 | Interest Earned: ₹23,144',
      },
    ],
    faqs: [
      {
        q: 'Why does the FD calculator use quarterly compounding?',
        a: 'Most Indian commercial banks compound fixed deposit interest quarterly and credit it either quarterly or at maturity.',
      },
      {
        q: 'Is TDS deducted from the result?',
        a: 'No. The calculator shows gross interest before any applicable TDS or income tax.',
      },
    ],
    contextualLinks: [
      { label: 'Compare with monthly investments in SIP Calculator', href: '/tools/sip-calculator/' },
      { label: 'Check simple interest in Simple Interest Calculator', href: '/tools/simple-interest-calculator/' },
    ],
  },
  'salary-calculator': {
    whatItDoes:
      'Estimates monthly and annual take-home (in-hand) salary from annual CTC after deducting employer/employee PF, professional tax, and estimated income tax.',
    whenToUse: [
      'Evaluating a new job offer CTC and estimating actual monthly bank credit.',
      'Comparing take-home pay across different variable bonus or deduction structures.',
    ],
    howToUse: [
      'Enter your annual CTC (Cost to Company) in INR.',
      'Adjust annual bonus/variable pay, monthly PF, and professional tax if applicable.',
    ],
    resultExplanation:
      'Monthly In-Hand shows your estimated monthly net pay after standard deductions. Annual Deductions summarizes total PF, professional tax, and estimated tax.',
    formula: 'Net Annual = CTC - Bonus - PF - Professional Tax - Estimated Tax',
    assumptions: [
      'Provides an estimate for quick budgeting; actual payroll deductions depend on your company salary structure and chosen tax regime.',
    ],
    examples: [
      {
        title: '₹12,00,000 CTC with ₹200/month Professional Tax',
        inputs: 'Annual CTC: ₹12,00,000 | Bonus: ₹0 | Monthly PF: ₹1,800 | PT: ₹200',
        result: 'Shows estimated monthly in-hand pay and annual deduction breakdown.',
      },
    ],
    faqs: [
      {
        q: 'Why is my actual payslip slightly different from the estimate?',
        a: 'Companies structure Basic, HRA, Special Allowance, and PF differently, and your chosen tax regime and declarations affect TDS.',
      },
    ],
    contextualLinks: [
      { label: 'Plan monthly savings with the SIP Calculator', href: '/tools/sip-calculator/' },
      { label: 'Calculate loan affordability with the EMI Calculator', href: '/tools/emi-calculator/' },
    ],
  },
  'age-calculator': {
    whatItDoes:
      'Calculates exact age in years, months, and days between your date of birth and a target date, plus total days lived.',
    whenToUse: [
      'Checking exact age eligibility for Indian competitive exams, school admissions, or passport forms.',
      'Finding the exact duration between a birth date and any reference date.',
    ],
    howToUse: [
      'Select your Date of Birth.',
      'Optionally change the "Age as of" date (defaults to today).',
    ],
    resultExplanation:
      'Displays completed years, months, and days, along with total days lived.',
    formula: 'Calendar-aware year, month, and day difference accounting for leap years and varying month lengths.',
    assumptions: [
      'Uses the Gregorian calendar; date of birth must not be in the future relative to the target date.',
    ],
    examples: [
      {
        title: 'Born 15 August 2000, checked on 15 August 2026',
        inputs: 'DOB: 2000-08-15 | Target: 2026-08-15',
        result: '26 years, 0 months, 0 days',
      },
    ],
    faqs: [
      {
        q: 'Does the Age Calculator account for leap years?',
        a: 'Yes. Calendar month lengths and leap years (such as 29 February) are handled accurately.',
      },
    ],
    contextualLinks: [
      { label: 'Measure any two dates with Date Difference Calculator', href: '/tools/date-difference-calculator/' },
      { label: 'Track upcoming tests with Exam Countdown', href: '/tools/exam-countdown/' },
    ],
  },
  'qr-code-generator': {
    whatItDoes:
      'Generates scannable QR codes locally in your browser for URLs, UPI payment links, Wi-Fi text, or plain notes, with one-click SVG and PNG downloads.',
    whenToUse: [
      'Creating a quick QR code for a website link, portfolio, or event registration form.',
      'Generating offline-safe QR codes without uploading text to third-party servers.',
    ],
    howToUse: [
      'Enter any URL or text.',
      'Select size and error correction level, then click Generate QR Code and download as SVG or PNG.',
    ],
    resultExplanation:
      'Renders a crisp vector SVG QR code immediately in the browser.',
    formula: 'Standard QR Code matrix encoding generated locally via client-side JavaScript.',
    assumptions: [
      'All QR generation happens locally in your browser; no text is sent to any server.',
    ],
    examples: [
      {
        title: 'Website URL QR Code',
        inputs: 'Text: https://dailyease-mu.vercel.app/ | Size: 256px | Error Correction: M',
        result: 'Generates a scannable 256×256 SVG/PNG QR code.',
      },
    ],
    faqs: [
      {
        q: 'Is my QR code data sent to a server?',
        a: 'No. The QR code is generated entirely in your browser.',
      },
      {
        q: 'Which format should I download: SVG or PNG?',
        a: 'Use SVG for printing or scaling to any size without blurriness; use PNG for quick sharing on WhatsApp, slides, or documents.',
      },
    ],
    contextualLinks: [
      { label: 'Count characters before encoding with Word Counter', href: '/tools/word-counter/' },
      { label: 'Format text with Text Utilities', href: '/tools/text-utilities/' },
    ],
  },
  'image-compressor': {
    whatItDoes:
      'Compresses JPG, PNG, and WebP images locally in your browser using HTML5 Canvas, showing original vs. compressed size and savings percentage.',
    whenToUse: [
      'Reducing photo file size before uploading to Indian government portals, job forms, or college applications.',
      'Shrinking images for faster website or email sharing without uploading private photos to a server.',
    ],
    howToUse: [
      'Select an image file (JPG, PNG, or WebP).',
      'Adjust quality and optional max width, then download the compressed image.',
    ],
    resultExplanation:
      'Shows the original size, compressed size, and percentage saved, with a direct download link.',
    formula: 'Client-side Canvas re-encoding at the selected quality and maximum width.',
    assumptions: [
      'Images never leave your device; all processing runs locally in your browser.',
    ],
    examples: [
      {
        title: 'Compressing a 2 MB photo for an online form',
        inputs: 'Quality: 75% | Max Width: 1200px | Format: JPEG',
        result: 'Typically reduces file size by 60–85% while keeping text and faces clear.',
      },
    ],
    faqs: [
      {
        q: 'Are my photos uploaded to any server?',
        a: 'No. Compression runs 100% locally in your browser using HTML5 Canvas.',
      },
    ],
    contextualLinks: [
      { label: 'Generate a QR code with QR Code Generator', href: '/tools/qr-code-generator/' },
      { label: 'Convert file sizes in Unit Converter', href: '/tools/unit-converter/' },
      { label: 'Resize exact pixel dimensions in Image Resizer', href: '/tools/image-resizer/' },
    ],
  },
  'image-resizer': {
    whatItDoes:
      'Resizes PNG, JPEG, and WebP images to exact pixel dimensions or percentages locally in your browser using HTML5 Canvas.',
    whenToUse: [
      'Resizing photos to exact dimensions required for online exam forms, passports, or social media.',
      'Scaling down large camera images while keeping the original aspect ratio.',
    ],
    howToUse: [
      'Upload or drag and drop a PNG, JPEG, or WebP image.',
      'Enter custom width/height, pick a percentage preset, or toggle aspect-ratio lock, then click Resize Image.',
    ],
    resultExplanation:
      'Displays original vs. resized dimensions and file sizes with a side-by-side preview and direct download.',
    assumptions: [
      'All image resizing runs 100% locally in your browser; no files are uploaded to any server.',
    ],
    examples: [
      {
        title: 'Scaling a 1600×900 image to 50%',
        inputs: 'Original: 1600×900 px | Preset: 50% | Aspect Ratio: Locked',
        result: 'Output: 800×450 px',
      },
    ],
    faqs: [
      {
        q: 'Does Image Resizer preserve PNG transparency?',
        a: 'Yes. Selecting PNG (or Auto with a PNG input) preserves transparent backgrounds.',
      },
      {
        q: 'Are my photos uploaded to a server?',
        a: 'No. Resizing happens entirely in your browser using HTML5 Canvas.',
      },
    ],
    contextualLinks: [
      { label: 'Reduce file size to a KB target in Image Compressor', href: '/tools/image-compressor/' },
      { label: 'Explore Create & Convert tools', href: '/category/create-convert/' },
    ],
  },
  'exam-document-studio': {
    whatItDoes:
      'Prepares and validates passport photographs and signatures against documented UPSC, NTA (JEE Main / NEET UG), and SSC specifications locally in your browser.',
    whenToUse: [
      'Preparing application photos and signatures before uploading to UPSC, NTA, or SSC portals.',
    ],
    howToUse: [
      'Select your examination and document type, review the official requirements, upload your image, and click Prepare & Validate.',
    ],
    resultExplanation:
      'Outputs a JPEG resized and compressed to the exam target with an automated technical check against KB and pixel bounds.',
    assumptions: [
      'Technical validation checks dimensions, format, and KB size; always verify the current Information Bulletin and final portal preview.',
    ],
    examples: [
      {
        title: 'Preparing a UPSC Passport Photo',
        inputs: 'Exam: UPSC | Document: Passport Photograph',
        result: 'Outputs 500×500 px JPEG within 20–200 KB.',
      },
    ],
    faqs: [
      {
        q: 'Are my exam documents uploaded to any server?',
        a: 'No. All resizing, compression, and validation run 100% locally in your browser.',
      },
    ],
    contextualLinks: [
      { label: 'Compress any image to a custom KB target in Image Compressor', href: '/tools/image-compressor/' },
      { label: 'Resize custom pixel dimensions in Image Resizer', href: '/tools/image-resizer/' },
    ],
  },
  'jpg-to-pdf': {
    whatItDoes: 'Combines one or more JPG or PNG images into a single PDF document locally in your browser.',
    whenToUse: ['Creating a single PDF of scanned certificates, mark sheets, or receipts.'],
    howToUse: ['Upload JPG/PNG images, reorder if needed, choose A4/Letter/Original, and click Create PDF.'],
    resultExplanation: 'Generates a validated PDF file with page count and file size.',
    assumptions: ['All processing runs locally in your browser; no images are uploaded.'],
    examples: [{ title: '2-page A4 Portrait PDF', inputs: '2 JPGs | Size: A4 | Portrait', result: 'Generates a 2-page PDF ready to download.' }],
    faqs: [{ q: 'Are my images uploaded to a server?', a: 'No. PDF creation runs 100% locally in your browser.' }],
    contextualLinks: [{ label: 'Optimize PDF size in PDF Compressor', href: '/tools/pdf-compressor/' }],
  },
  'pdf-compressor': {
    whatItDoes: 'Optimizes PDF files locally in your browser using lossless object-stream compression.',
    whenToUse: ['Reducing overhead on unoptimized PDFs without blurring text or vector graphics.'],
    howToUse: ['Upload a PDF and click Optimize PDF to compare original vs. output size.'],
    resultExplanation: 'Reports actual output size and percentage saved; if the PDF is already compact, it tells you honestly.',
    assumptions: ['Lossless object-stream optimization does not re-compress embedded raster images.'],
    examples: [{ title: 'Optimizing an unoptimized PDF', inputs: 'PDF file', result: 'Shows exact output KB and % saved.' }],
    faqs: [{ q: 'Why did my PDF size barely change?', a: 'If a PDF already uses compressed streams or large embedded photos, lossless rewrite cannot shrink it further.' }],
    contextualLinks: [{ label: 'Merge PDFs in PDF Merger', href: '/tools/pdf-merger/' }],
  },
  'pdf-merger': {
    whatItDoes: 'Combines and reorders multiple PDF files into a single PDF locally in your browser.',
    whenToUse: ['Joining application forms, ID proofs, and mark sheets into one PDF.'],
    howToUse: ['Select 2 or more PDFs, reorder with ↑, and click Merge PDFs.'],
    resultExplanation: 'Outputs a single merged PDF with total page count and size.',
    assumptions: ['Runs 100% locally; encrypted PDFs cannot be merged without decryption.'],
    examples: [{ title: 'Merging 2 PDFs', inputs: '2 PDF files', result: 'Single combined PDF.' }],
    faqs: [{ q: 'Is there a server upload limit?', a: 'No server is used; everything runs in your browser.' }],
    contextualLinks: [{ label: 'Extract specific pages in PDF Splitter', href: '/tools/pdf-splitter/' }],
  },
  'pdf-splitter': {
    whatItDoes: 'Extracts specific pages or page ranges (such as 1, 3-5) from a PDF locally in your browser.',
    whenToUse: ['Pulling out only the relevant pages from a multi-page document.'],
    howToUse: ['Upload a PDF, enter page numbers/ranges, and click Extract Pages.'],
    resultExplanation: 'Generates a new PDF containing only the selected pages.',
    assumptions: ['Page numbers are 1-based; runs 100% locally.'],
    examples: [{ title: 'Extracting pages 1 and 3–5', inputs: 'Range: 1, 3-5', result: '4-page extracted PDF.' }],
    faqs: [{ q: 'Does this modify my original PDF?', a: 'No, your original file remains untouched.' }],
    contextualLinks: [{ label: 'Convert PDF pages to images in PDF to JPG', href: '/tools/pdf-to-jpg/' }],
  },
  'pdf-to-jpg': {
    whatItDoes: 'Renders PDF pages into downloadable JPG or PNG images locally in your browser.',
    whenToUse: ['Converting PDF pages into images for forms or previews.'],
    howToUse: ['Upload a PDF, choose JPG or PNG and quality, and click Convert Pages.'],
    resultExplanation: 'Displays each rendered page with its file size and download button.',
    assumptions: ['Runs 100% locally using Mozilla PDF.js.'],
    examples: [{ title: 'Converting a 2-page PDF to JPG', inputs: 'Format: JPG | Quality: 0.9', result: '2 downloadable JPG images.' }],
    faqs: [{ q: 'Are my PDFs uploaded?', a: 'No, rendering happens locally in your browser.' }],
    contextualLinks: [{ label: 'Combine images back into PDF in JPG to PDF', href: '/tools/jpg-to-pdf/' }],
  },
  'simple-interest-calculator': {
    whatItDoes:
      'Calculates simple interest and total maturity amount on a principal sum over a given number of years at a fixed annual interest rate.',
    whenToUse: [
      'Estimating interest on short-term personal loans, informal borrowings, or flat-rate deposits.',
      'Comparing simple interest against compounding returns over the same tenure.',
    ],
    howToUse: [
      'Enter the principal amount in INR.',
      'Enter the annual interest rate (%) and time period in years.',
    ],
    resultExplanation:
      'Simple Interest is calculated only on the original principal. Total Amount is Principal plus Simple Interest.',
    formula: 'SI = (P × R × T) / 100; Total Amount = P + SI',
    assumptions: [
      'Assumes interest is not compounded; rate is applied strictly to the initial principal.',
      'Does not include processing fees or taxes.',
    ],
    examples: [
      {
        title: '₹50,000 at 8% p.a. for 3 years',
        inputs: 'Principal: ₹50,000 | Rate: 8% | Time: 3 years',
        result: 'Simple Interest: ₹12,000 | Total Amount: ₹62,000',
      },
    ],
    faqs: [
      {
        q: 'How is Simple Interest different from Compound Interest?',
        a: 'Simple interest is earned only on the original principal, whereas compound interest earns interest on both the principal and previously accumulated interest.',
      },
      {
        q: 'Do Indian banks use simple interest for Fixed Deposits?',
        a: 'Most Indian bank FDs use quarterly compounding, though some short-term deposits under 6 months may pay simple interest.',
      },
    ],
    contextualLinks: [
      { label: 'Compare with Compound Interest Calculator', href: '/tools/compound-interest-calculator/' },
      { label: 'Check quarterly-compounded bank returns in FD Calculator', href: '/tools/fd-calculator/' },
    ],
  },
  'compound-interest-calculator': {
    whatItDoes:
      'Calculates compound interest and maturity value for a lump-sum investment or loan across annual, half-yearly, quarterly, or monthly compounding.',
    whenToUse: [
      'Projecting lump-sum savings growth over multiple years.',
      'Comparing how compounding frequency (quarterly vs. annual) affects total returns.',
    ],
    howToUse: [
      'Enter the principal amount in INR.',
      'Enter the annual interest rate (%), tenure in years, and compounding frequency.',
    ],
    resultExplanation:
      'Total Amount reflects principal plus compounded interest. Compound Interest is Total Amount minus Principal.',
    formula: 'A = P × (1 + r / n)^(n × t), where r = annual rate / 100 and n = compounding periods per year',
    assumptions: [
      'Assumes a constant interest rate and no intermediate withdrawals or additions.',
      'Taxes (such as TDS or capital gains) are not deducted.',
    ],
    examples: [
      {
        title: '₹50,000 at 8% p.a. for 3 years (quarterly compounding)',
        inputs: 'Principal: ₹50,000 | Rate: 8% | Time: 3 years | Frequency: Quarterly (4)',
        result: 'Compound Interest: ₹13,412.09 | Total Amount: ₹63,412.09',
      },
    ],
    faqs: [
      {
        q: 'Does higher compounding frequency always increase returns?',
        a: 'Yes, for the same nominal annual rate, monthly or quarterly compounding yields slightly more than annual compounding.',
      },
      {
        q: 'What compounding frequency should I choose for Indian bank FDs?',
        a: 'Select Quarterly (4), which is the standard compounding frequency for most Indian commercial banks.',
      },
    ],
    contextualLinks: [
      { label: 'Compare with Simple Interest Calculator', href: '/tools/simple-interest-calculator/' },
      { label: 'Plan monthly investments in SIP Calculator', href: '/tools/sip-calculator/' },
    ],
  },
  'electricity-cost-estimator': {
    whatItDoes:
      'Estimates your monthly electricity bill from total units consumed (kWh), per-unit tariff rate, and fixed monthly meter/service charges.',
    whenToUse: [
      'Estimating your monthly home or hostel electricity bill before the DISCOM bill arrives.',
      'Checking how reducing AC or geyser usage impacts your monthly electricity cost.',
    ],
    howToUse: [
      'Enter total units consumed in kWh (from your meter reading difference).',
      'Enter your per-unit rate in INR and any fixed monthly charge.',
    ],
    resultExplanation:
      'Energy Charge is Units × Rate per Unit. Total Bill adds the Fixed Charge to the Energy Charge.',
    formula: 'Total Bill = (Units (kWh) × Rate per Unit) + Fixed Charge',
    assumptions: [
      'Uses a single flat per-unit rate; actual state DISCOM bills may apply tiered slab rates, fuel surcharges, or electricity duty.',
    ],
    examples: [
      {
        title: '250 units at ₹7/unit with ₹100 fixed charge',
        inputs: 'Units: 250 kWh | Rate: ₹7/unit | Fixed Charge: ₹100',
        result: 'Energy Charge: ₹1,750 | Total Bill: ₹1,850',
      },
    ],
    faqs: [
      {
        q: 'Why might my actual DISCOM bill differ slightly from this estimate?',
        a: 'Indian electricity boards often use progressive slab tariffs (e.g., 0–100, 101–200 units) plus state electricity duty and fuel adjustment charges.',
      },
      {
        q: 'How do I estimate units for a single appliance?',
        a: 'Use the Appliance Consumption Calculator to find daily and monthly kWh for an AC, fridge, or geyser.',
      },
    ],
    contextualLinks: [
      { label: 'Calculate single-device usage in Appliance Consumption Calculator', href: '/tools/appliance-consumption-calculator/' },
      { label: 'Explore Home & Daily Life tools', href: '/category/home-daily-life/' },
    ],
  },
  'mileage-calculator': {
    whatItDoes:
      'Calculates your vehicle fuel efficiency (mileage in km/litre) from distance driven and fuel consumed, with optional fuel-price cost per km.',
    whenToUse: [
      'Checking real-world mileage of your car, bike, or scooter between tank-to-tank refills.',
      'Comparing city vs. highway fuel efficiency.',
    ],
    howToUse: [
      'Enter total distance travelled in kilometres.',
      'Enter fuel consumed in litres (and optional fuel price per litre).',
    ],
    resultExplanation:
      'Mileage is Distance ÷ Fuel Consumed (km/L). If fuel price is entered, Cost per km is also displayed.',
    formula: 'Mileage (km/L) = Distance (km) / Fuel Used (L)',
    assumptions: [
      'Assumes accurate odometer distance and full-tank-to-full-tank fuel measurement.',
    ],
    examples: [
      {
        title: '360 km highway drive using 20 litres of petrol',
        inputs: 'Distance: 360 km | Fuel Used: 20 L',
        result: 'Mileage: 18 km/L',
      },
    ],
    faqs: [
      {
        q: 'What is the most accurate way to measure vehicle mileage?',
        a: 'Fill the tank to auto-cutoff, reset the trip meter, drive normally, and refill to auto-cutoff at the next stop. Divide trip km by litres refilled.',
      },
    ],
    contextualLinks: [
      { label: 'Estimate trip fuel spend in Fuel Cost Calculator', href: '/tools/fuel-cost-calculator/' },
      { label: 'Plan full travel expenses in Trip Budget Calculator', href: '/tools/trip-budget-calculator/' },
    ],
  },
  'expense-splitter': {
    whatItDoes:
      'Splits a shared bill, trip cost, or group dinner evenly among any number of people, with optional tip percentage.',
    whenToUse: [
      'Dividing restaurant bills, cab fares, or weekend trip expenses among friends.',
      'Calculating exact per-person share including service tip.',
    ],
    howToUse: [
      'Enter the total bill amount in INR.',
      'Enter the number of people (and optional tip %).',
    ],
    resultExplanation:
      'Grand Total adds any tip to the bill, and Per Person divides Grand Total equally by the number of people.',
    formula: 'Grand Total = Total + (Total × Tip% / 100); Per Person = Grand Total / People',
    assumptions: [
      'Assumes an equal split across all participants.',
    ],
    examples: [
      {
        title: 'Splitting a ₹2,400 dinner bill among 4 friends',
        inputs: 'Total: ₹2,400 | People: 4 | Tip: 0%',
        result: 'Per Person: ₹600',
      },
    ],
    faqs: [
      {
        q: 'Can I include a tip or service charge before splitting?',
        a: 'Yes. Enter the tip percentage and the calculator adds it to the grand total before dividing by the number of people.',
      },
    ],
    contextualLinks: [
      { label: 'Estimate full group travel costs in Trip Budget Calculator', href: '/tools/trip-budget-calculator/' },
      { label: 'Calculate fuel share in Fuel Cost Calculator', href: '/tools/fuel-cost-calculator/' },
    ],
  },
  'marks-percentage-calculator': {
    whatItDoes:
      'Calculates your exam percentage from obtained marks and total maximum marks.',
    whenToUse: [
      'Checking board exam, semester, or competitive test percentages.',
      'Verifying eligibility cutoffs for college admissions.',
    ],
    howToUse: [
      'Enter the marks you obtained.',
      'Enter the maximum possible marks.',
    ],
    resultExplanation:
      'Percentage is (Obtained Marks ÷ Total Marks) × 100.',
    formula: 'Percentage = (Obtained Marks / Total Marks) × 100',
    assumptions: [
      'Assumes equal weightage across all marks entered.',
    ],
    examples: [
      {
        title: '450 marks out of 500 in Class 12 Boards',
        inputs: 'Obtained: 450 | Total: 500',
        result: 'Percentage: 90%',
      },
    ],
    faqs: [
      {
        q: 'Can I enter decimal marks?',
        a: 'Yes, decimal values such as 445.5 out of 500 are supported.',
      },
    ],
    contextualLinks: [
      { label: 'Convert percentage to letter grade in Grade Calculator', href: '/tools/grade-calculator/' },
      { label: 'Calculate semester GPA in CGPA Calculator', href: '/tools/cgpa-calculator/' },
    ],
  },
  'grade-calculator': {
    whatItDoes:
      'Maps a percentage score to a standard letter grade and grade point.',
    whenToUse: [
      'Estimating your letter grade from a percentage score.',
      'Checking where a score falls on a 10-point grading band.',
    ],
    howToUse: [
      'Enter your percentage score between 0 and 100.',
    ],
    resultExplanation:
      'Displays the corresponding letter grade and 10-point grade equivalent.',
    formula: 'Standard percentage-to-grade band mapping (0–100%).',
    assumptions: [
      'Universities and boards define their own grading slabs; use this as a general reference.',
    ],
    examples: [
      {
        title: '85% score',
        inputs: 'Percentage: 85%',
        result: 'Grade: A / 9 (varies by institutional band)',
      },
    ],
    faqs: [
      {
        q: 'Do all Indian universities use the same grade boundaries?',
        a: 'No. Institutions like CBSE, VTU, Anna University, and Mumbai University set their own grade cutoffs.',
      },
    ],
    contextualLinks: [
      { label: 'Calculate percentage first in Marks Percentage Calculator', href: '/tools/marks-percentage-calculator/' },
      { label: 'Compute credit-weighted GPA in CGPA Calculator', href: '/tools/cgpa-calculator/' },
    ],
  },
  'exam-countdown': {
    whatItDoes:
      'Counts the exact number of days remaining until your exam date.',
    whenToUse: [
      'Planning revision schedules for JEE, NEET, UPSC, or semester exams.',
    ],
    howToUse: [
      'Select your upcoming exam date.',
    ],
    resultExplanation:
      'Shows total days remaining from today until the exam date.',
    formula: 'Days Remaining = Exam Date − Current Date (in calendar days)',
    assumptions: [
      'Uses your device local date.',
    ],
    examples: [
      {
        title: '10 days before exam',
        inputs: 'Current Date: 2026-12-22 | Exam Date: 2027-01-01',
        result: '10 days remaining',
      },
    ],
    faqs: [
      {
        q: 'Does it include today or only full days left?',
        a: 'It calculates the calendar-day difference between today and your selected exam date.',
      },
    ],
    contextualLinks: [
      { label: 'Track class attendance in Attendance Calculator', href: '/tools/attendance-calculator/' },
      { label: 'Manage study tasks in Deadline Planner', href: '/tools/deadline-planner/' },
    ],
  },
  'trip-budget-calculator': {
    whatItDoes:
      'Estimates total trip cost and per-person budget across transport, stay, food, and miscellaneous expenses.',
    whenToUse: [
      'Planning a weekend road trip, train/flight holiday, or college group tour.',
    ],
    howToUse: [
      'Enter transport cost, stay per night × nights, food per day × days, miscellaneous cost, and number of travellers.',
    ],
    resultExplanation:
      'Total Budget sums all four categories; Per Person divides Total Budget by travellers.',
    formula: 'Total = Transport + (Stay/Night × Nights) + (Food/Day × Days) + Misc',
    assumptions: [
      'Assumes equal cost sharing among all travellers.',
    ],
    examples: [
      {
        title: '1-night trip with ₹1,000 transport, ₹2,000 stay, ₹1,500 food, ₹500 misc',
        inputs: 'Transport: ₹1,000 | Stay: ₹2,000 × 1 | Food: ₹1,500 × 1 | Misc: ₹500',
        result: 'Total Budget: ₹5,000',
      },
    ],
    faqs: [
      {
        q: 'Can I use this for solo travel?',
        a: 'Yes, leave passengers at 1.',
      },
    ],
    contextualLinks: [
      { label: 'Estimate fuel spend in Fuel Cost Calculator', href: '/tools/fuel-cost-calculator/' },
      { label: 'Split shared bills in Expense Splitter', href: '/tools/expense-splitter/' },
    ],
  },
  'appliance-consumption-calculator': {
    whatItDoes:
      'Estimates electricity units (kWh) and cost for a single home appliance based on wattage, daily hours, and days.',
    whenToUse: [
      'Checking how much an AC, geyser, fridge, or PC adds to your monthly electricity bill.',
    ],
    howToUse: [
      'Enter appliance wattage (W), daily usage hours, number of days, and per-unit tariff (₹/kWh).',
    ],
    resultExplanation:
      'Total kWh = (Watts × Hours/Day × Days) / 1000.',
    formula: 'Total kWh = (Watts × Hours × Days) / 1000; Cost = Total kWh × Rate',
    assumptions: [
      'Assumes constant power draw; inverter ACs and refrigerators cycle their compressors.',
    ],
    examples: [
      {
        title: '1000 W appliance run 2 hours/day for 30 days',
        inputs: 'Watts: 1000 W | Hours/Day: 2 | Days: 30',
        result: 'Total Consumption: 60 kWh (units)',
      },
    ],
    faqs: [
      {
        q: 'How many watts is 1 unit of electricity?',
        a: '1 unit = 1 kWh = 1,000 watts running for 1 hour.',
      },
    ],
    contextualLinks: [
      { label: 'Estimate your full monthly bill in Electricity Cost Estimator', href: '/tools/electricity-cost-estimator/' },
    ],
  },
  'paint-quantity-calculator': {
    whatItDoes:
      'Estimates litres of wall paint required from total paintable area, number of coats, and paint coverage.',
    whenToUse: [
      'Estimating paint buckets needed before painting a room or flat.',
    ],
    howToUse: [
      'Enter wall area in sq ft, number of coats, and coverage (sq ft per litre).',
    ],
    resultExplanation:
      'Litres Required = (Area × Coats) ÷ Coverage per Litre.',
    formula: 'Litres = (Area (sq ft) × Coats) / Coverage (sq ft/L)',
    assumptions: [
      'Does not subtract doors/windows unless you exclude them from the area.',
    ],
    examples: [
      {
        title: '200 sq ft wall with 2 coats at 100 sq ft/L coverage',
        inputs: 'Area: 200 sq ft | Coats: 2 | Coverage: 100 sq ft/L',
        result: 'Paint Required: 4 Litres',
      },
    ],
    faqs: [
      {
        q: 'Should I buy a little extra paint?',
        a: 'Yes, keeping 5–10% extra helps cover touch-ups and surface absorption.',
      },
    ],
    contextualLinks: [
      { label: 'Measure floor or wall dimensions in Room Area Calculator', href: '/tools/room-area-calculator/' },
    ],
  },
  'room-area-calculator': {
    whatItDoes:
      'Calculates room floor area in square feet and square metres from length and width.',
    whenToUse: [
      'Measuring room size for flooring, tiles, carpets, or furniture planning.',
    ],
    howToUse: [
      'Enter room length and width in feet.',
    ],
    resultExplanation:
      'Area (sq ft) = Length × Width; also converts to square metres.',
    formula: 'Area (sq ft) = Length × Width; Area (sq m) = Area (sq ft) × 0.092903',
    assumptions: [
      'Assumes a rectangular room.',
    ],
    examples: [
      {
        title: '10 ft × 12 ft bedroom',
        inputs: 'Length: 10 ft | Width: 12 ft',
        result: 'Area: 120 sq ft (11.15 sq m)',
      },
    ],
    faqs: [
      {
        q: 'How do I convert sq ft to sq m?',
        a: 'Multiply square feet by 0.092903 (or use our Unit Converter).',
      },
    ],
    contextualLinks: [
      { label: 'Estimate wall paint in Paint Quantity Calculator', href: '/tools/paint-quantity-calculator/' },
      { label: 'Convert more area units in Unit Converter', href: '/tools/unit-converter/' },
    ],
  },
  'date-difference-calculator': {
    whatItDoes:
      'Calculates the exact number of days, weeks, and approximate months between two calendar dates.',
    whenToUse: [
      'Counting days between project milestones, travel dates, or notice periods.',
    ],
    howToUse: [
      'Select the start date and end date.',
    ],
    resultExplanation:
      'Shows total calendar days between the two dates.',
    formula: 'Total Days = |End Date − Start Date| in UTC calendar days',
    assumptions: [
      'Uses the Gregorian calendar and accounts for leap years.',
    ],
    examples: [
      {
        title: '1 January 2026 to 11 January 2026',
        inputs: 'Start: 2026-01-01 | End: 2026-01-11',
        result: '10 days',
      },
    ],
    faqs: [
      {
        q: 'Does it handle leap years?',
        a: 'Yes, leap years such as 2024 and 2028 are handled automatically.',
      },
    ],
    contextualLinks: [
      { label: 'Calculate exact age in Age Calculator', href: '/tools/age-calculator/' },
      { label: 'Count days to an exam in Exam Countdown', href: '/tools/exam-countdown/' },
    ],
  },
  'word-counter': {
    whatItDoes:
      'Counts words, characters (with and without spaces), sentences, paragraphs, and estimated reading time in real time as you type or paste text.',
    whenToUse: [
      'Checking essay, assignment, or scholarship application word limits.',
      'Measuring social media post or meta-description character counts.',
    ],
    howToUse: [
      'Type or paste your text into the input box.',
      'Review live statistics, click Copy Stats to copy the summary, or Clear to reset.',
    ],
    resultExplanation:
      'Displays total words, characters (with/without spaces), sentences, paragraphs, and estimated reading time.',
    assumptions: [
      'All text processing runs locally in your browser; nothing is sent to a server.',
    ],
    examples: [
      {
        title: 'Counting a 3-word sentence',
        inputs: 'Text: "Hello world test"',
        result: 'Words: 3 | Characters: 16 (14 without spaces) | Sentences: 1 | Paragraphs: 1',
      },
    ],
    faqs: [
      {
        q: 'Is my pasted text stored or uploaded anywhere?',
        a: 'No. Word Counter runs 100% locally in your browser.',
      },
    ],
    contextualLinks: [
      { label: 'Transform text case or clean spaces in Text Utilities', href: '/tools/text-utilities/' },
      { label: 'Generate a QR code from text in QR Code Generator', href: '/tools/qr-code-generator/' },
    ],
  },
  'text-utilities': {
    whatItDoes:
      'Transforms text locally in your browser: convert to UPPERCASE, lowercase, Title Case, remove extra spaces, or reverse text.',
    whenToUse: [
      'Fixing accidental Caps Lock text or formatting headings in Title Case.',
      'Cleaning up extra whitespace copied from PDFs or emails.',
    ],
    howToUse: [
      'Paste or type your text, click any transformation button, then Copy or Clear.',
    ],
    resultExplanation:
      'Updates the output box immediately with the transformed text.',
    assumptions: [
      'All transformations run locally in your browser with zero server calls.',
    ],
    examples: [
      {
        title: 'Converting lowercase text to UPPERCASE',
        inputs: 'Input: "hello world" | Action: UPPERCASE',
        result: 'Output: "HELLO WORLD"',
      },
    ],
    faqs: [
      {
        q: 'Can I copy the transformed text with one click?',
        a: 'Yes, click Copy Output to copy the result to your clipboard.',
      },
    ],
    contextualLinks: [
      { label: 'Count words and characters in Word Counter', href: '/tools/word-counter/' },
      { label: 'Explore Create & Convert tools', href: '/category/create-convert/' },
    ],
  },
  'exam-document-studio': {
    whatItDoes:
      'Prepares and validates passport photographs and signatures against documented UPSC, NTA (JEE Main / NEET UG), and SSC specifications locally in your browser.',
    whenToUse: [
      'Preparing application photos and signatures before uploading to UPSC, NTA, or SSC portals.',
    ],
    howToUse: [
      'Select your examination and document type, review the official requirements, upload your image, and click Prepare & Validate.',
    ],
    resultExplanation:
      'Outputs a JPEG resized and compressed to the exam target with an automated technical check against KB and pixel bounds.',
    assumptions: [
      'Technical validation checks dimensions, format, and KB size; always verify the current Information Bulletin and final portal preview.',
    ],
    examples: [
      {
        title: 'Preparing a UPSC Passport Photo',
        inputs: 'Exam: UPSC | Document: Passport Photograph',
        result: 'Outputs 500×500 px JPEG within 20–200 KB.',
      },
    ],
    faqs: [
      {
        q: 'Are my exam documents uploaded to any server?',
        a: 'No. All resizing, compression, and validation run 100% locally in your browser.',
      },
    ],
    contextualLinks: [
      { label: 'Compress any image to a custom KB target in Image Compressor', href: '/tools/image-compressor/' },
      { label: 'Resize custom pixel dimensions in Image Resizer', href: '/tools/image-resizer/' },
    ],
  },
  'jpg-to-pdf': {
    whatItDoes: 'Combines one or more JPG or PNG images into a single PDF document locally in your browser.',
    whenToUse: ['Creating a single PDF of scanned certificates, mark sheets, or receipts.'],
    howToUse: ['Upload JPG/PNG images, reorder if needed, choose A4/Letter/Original, and click Create PDF.'],
    resultExplanation: 'Generates a validated PDF file with page count and file size.',
    assumptions: ['All processing runs locally in your browser; no images are uploaded.'],
    examples: [{ title: '2-page A4 Portrait PDF', inputs: '2 JPGs | Size: A4 | Portrait', result: 'Generates a 2-page PDF ready to download.' }],
    faqs: [{ q: 'Are my images uploaded to a server?', a: 'No. PDF creation runs 100% locally in your browser.' }],
    contextualLinks: [{ label: 'Optimize PDF size in PDF Compressor', href: '/tools/pdf-compressor/' }],
  },
  'pdf-compressor': {
    whatItDoes: 'Optimizes PDF files locally in your browser using lossless object-stream compression.',
    whenToUse: ['Reducing overhead on unoptimized PDFs without blurring text or vector graphics.'],
    howToUse: ['Upload a PDF and click Optimize PDF to compare original vs. output size.'],
    resultExplanation: 'Reports actual output size and percentage saved; if the PDF is already compact, it tells you honestly.',
    assumptions: ['Lossless object-stream optimization does not re-compress embedded raster images.'],
    examples: [{ title: 'Optimizing an unoptimized PDF', inputs: 'PDF file', result: 'Shows exact output KB and % saved.' }],
    faqs: [{ q: 'Why did my PDF size barely change?', a: 'If a PDF already uses compressed streams or large embedded photos, lossless rewrite cannot shrink it further.' }],
    contextualLinks: [{ label: 'Merge PDFs in PDF Merger', href: '/tools/pdf-merger/' }],
  },
  'pdf-merger': {
    whatItDoes: 'Combines and reorders multiple PDF files into a single PDF locally in your browser.',
    whenToUse: ['Joining application forms, ID proofs, and mark sheets into one PDF.'],
    howToUse: ['Select 2 or more PDFs, reorder with ↑, and click Merge PDFs.'],
    resultExplanation: 'Outputs a single merged PDF with total page count and size.',
    assumptions: ['Runs 100% locally; encrypted PDFs cannot be merged without decryption.'],
    examples: [{ title: 'Merging 2 PDFs', inputs: '2 PDF files', result: 'Single combined PDF.' }],
    faqs: [{ q: 'Is there a server upload limit?', a: 'No server is used; everything runs in your browser.' }],
    contextualLinks: [{ label: 'Extract specific pages in PDF Splitter', href: '/tools/pdf-splitter/' }],
  },
  'pdf-splitter': {
    whatItDoes: 'Extracts specific pages or page ranges (such as 1, 3-5) from a PDF locally in your browser.',
    whenToUse: ['Pulling out only the relevant pages from a multi-page document.'],
    howToUse: ['Upload a PDF, enter page numbers/ranges, and click Extract Pages.'],
    resultExplanation: 'Generates a new PDF containing only the selected pages.',
    assumptions: ['Page numbers are 1-based; runs 100% locally.'],
    examples: [{ title: 'Extracting pages 1 and 3–5', inputs: 'Range: 1, 3-5', result: '4-page extracted PDF.' }],
    faqs: [{ q: 'Does this modify my original PDF?', a: 'No, your original file remains untouched.' }],
    contextualLinks: [{ label: 'Convert PDF pages to images in PDF to JPG', href: '/tools/pdf-to-jpg/' }],
  },
  'pdf-to-jpg': {
    whatItDoes: 'Renders PDF pages into downloadable JPG or PNG images locally in your browser.',
    whenToUse: ['Converting PDF pages into images for forms or previews.'],
    howToUse: ['Upload a PDF, choose JPG or PNG and quality, and click Convert Pages.'],
    resultExplanation: 'Displays each rendered page with its file size and download button.',
    assumptions: ['Runs 100% locally using Mozilla PDF.js.'],
    examples: [{ title: 'Converting a 2-page PDF to JPG', inputs: 'Format: JPG | Quality: 0.9', result: '2 downloadable JPG images.' }],
    faqs: [{ q: 'Are my PDFs uploaded?', a: 'No, rendering happens locally in your browser.' }],
    contextualLinks: [{ label: 'Combine images back into PDF in JPG to PDF', href: '/tools/jpg-to-pdf/' }],
  },
  'todo-list': {
    whatItDoes:
      'A lightweight, local-first To-Do List that saves tasks in your browser so you can add, check off, and clear completed items without an account.',
    whenToUse: [
      'Tracking daily errands, bill payments, or study tasks privately on your device.',
    ],
    howToUse: [
      'Enter a task name and click Add Task.',
      'Check off completed tasks, Delete individual items, or click Clear Completed.',
    ],
    resultExplanation:
      'Tasks are saved automatically in your browser localStorage under de_todo_items.',
    assumptions: [
      'Data is stored locally in your browser only; clearing browser site data removes saved tasks.',
    ],
    examples: [
      {
        title: 'Adding a daily errand',
        inputs: 'New Task: "Pay electricity bill"',
        result: 'Added to your local list and persisted across page reloads.',
      },
    ],
    faqs: [
      {
        q: 'Do my tasks sync across devices?',
        a: 'No. DailyEase is account-free and local-first, so tasks stay on the current browser and device.',
      },
    ],
    contextualLinks: [
      { label: 'Track daily streaks in Habit Tracker', href: '/tools/habit-tracker/' },
      { label: 'Track due dates in Deadline Planner', href: '/tools/deadline-planner/' },
    ],
  },
  'habit-tracker': {
    whatItDoes:
      'A local-first daily Habit Tracker that lets you add habits, mark them done for today, and track your day streak in your browser.',
    whenToUse: [
      'Building consistent daily routines such as reading, exercise, or revision.',
    ],
    howToUse: [
      'Enter a habit name and click Add Habit.',
      'Click a habit button once per day to increment its streak, or Delete to remove it.',
    ],
    resultExplanation:
      'Habits and streaks are stored locally in your browser localStorage under de_habits.',
    assumptions: [
      'Stored locally on your device only; no account or cloud sync.',
    ],
    examples: [
      {
        title: 'Tracking a daily reading habit',
        inputs: 'Habit: "Read 20 minutes"',
        result: 'Clicking the habit marks it ✓ for today and increments the streak.',
      },
    ],
    faqs: [
      {
        q: 'Where is my habit data stored?',
        a: 'Locally in your browser under de_habits. It is never sent to any server.',
      },
    ],
    contextualLinks: [
      { label: 'Manage daily tasks in To-Do List', href: '/tools/todo-list/' },
      { label: 'Track upcoming due dates in Deadline Planner', href: '/tools/deadline-planner/' },
    ],
  },
  'deadline-planner': {
    whatItDoes:
      'A local-first Deadline Planner that sorts upcoming tasks by due date and shows how many days remain or whether a deadline is overdue.',
    whenToUse: [
      'Keeping track of college submissions, project milestones, or bill due dates.',
    ],
    howToUse: [
      'Enter a task name and due date, then click Add Deadline.',
    ],
    resultExplanation:
      'Deadlines are sorted chronologically and saved locally in localStorage under de_deadlines.',
    assumptions: [
      'Uses your device local date and browser storage only.',
    ],
    examples: [
      {
        title: 'Adding a project submission deadline',
        inputs: 'Task: "Project submission" | Due Date: upcoming date',
        result: 'Displays sorted deadline with days left (or Overdue).',
      },
    ],
    faqs: [
      {
        q: 'Can I delete a deadline after completing it?',
        a: 'Yes, click the Delete button next to any deadline.',
      },
    ],
    contextualLinks: [
      { label: 'Count days to an exam in Exam Countdown', href: '/tools/exam-countdown/' },
      { label: 'Manage daily tasks in To-Do List', href: '/tools/todo-list/' },
    ],
  },
};
