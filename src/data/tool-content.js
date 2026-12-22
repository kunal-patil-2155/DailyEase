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
  'in-hand-salary-calculator': {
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
    ],
  },
};
