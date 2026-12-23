/**
 * Field configurations for the 17 FormulaTool-powered calculators.
 */
export const FORMULA_CONFIGS = {
  'sip-calculator': {
    submitLabel: 'Calculate SIP',
    emptyText: 'Enter monthly investment, expected return %, and duration.',
    fields: [
      { name: 'monthlyInvestment', label: 'Monthly SIP Amount', type: 'number', prefix: '₹', placeholder: 'e.g. 5000', min: '1' },
      { name: 'annualRate', label: 'Expected Annual Return', type: 'number', suffix: '% p.a.', placeholder: 'e.g. 12', min: '0', max: '100' },
      { name: 'years', label: 'Investment Duration (Years)', type: 'number', suffix: 'yrs', placeholder: 'e.g. 10', min: '1', max: '50', step: '1' },
    ],
  },
  'simple-interest-calculator': {
    submitLabel: 'Calculate Interest',
    emptyText: 'Enter principal, annual rate, and time in years.',
    fields: [
      { name: 'principal', label: 'Principal Amount', type: 'number', prefix: '₹', placeholder: 'e.g. 100000', min: '1' },
      { name: 'annualRate', label: 'Annual Interest Rate', type: 'number', suffix: '%', placeholder: 'e.g. 8', min: '0', max: '100' },
      { name: 'years', label: 'Time Period (Years)', type: 'number', suffix: 'yrs', placeholder: 'e.g. 3', min: '0.1', max: '100' },
    ],
  },
  'compound-interest-calculator': {
    submitLabel: 'Calculate Compound Interest',
    emptyText: 'Enter principal, rate, duration, and compounding frequency.',
    fields: [
      { name: 'principal', label: 'Principal Amount', type: 'number', prefix: '₹', placeholder: 'e.g. 100000', min: '1' },
      { name: 'annualRate', label: 'Annual Interest Rate', type: 'number', suffix: '%', placeholder: 'e.g. 8', min: '0', max: '100' },
      { name: 'years', label: 'Time Period (Years)', type: 'number', suffix: 'yrs', placeholder: 'e.g. 5', min: '0.1', max: '100' },
      {
        name: 'frequency',
        label: 'Compounding Frequency',
        type: 'select',
        defaultValue: '1',
        options: [
          { value: '1', label: 'Yearly (1x/year)' },
          { value: '2', label: 'Half-Yearly (2x/year)' },
          { value: '4', label: 'Quarterly (4x/year)' },
          { value: '12', label: 'Monthly (12x/year)' },
        ],
      },
    ],
  },
  'fd-calculator': {
    submitLabel: 'Calculate FD Maturity',
    emptyText: 'Enter deposit amount, interest rate, and tenure.',
    fields: [
      { name: 'principal', label: 'Deposit Amount', type: 'number', prefix: '₹', placeholder: 'e.g. 100000', min: '1' },
      { name: 'annualRate', label: 'Annual Interest Rate', type: 'number', suffix: '%', placeholder: 'e.g. 7', min: '0', max: '100' },
      { name: 'years', label: 'Tenure (Years)', type: 'number', suffix: 'yrs', placeholder: 'e.g. 3', min: '0.1', max: '100' },
      {
        name: 'frequency',
        label: 'Compounding Frequency',
        type: 'select',
        defaultValue: '4',
        options: [
          { value: '4', label: 'Quarterly (Standard Indian FD)' },
          { value: '1', label: 'Yearly' },
          { value: '2', label: 'Half-Yearly' },
          { value: '12', label: 'Monthly' },
        ],
      },
    ],
  },
  'salary-calculator': {
    submitLabel: 'Estimate In-Hand Salary',
    emptyText: 'Enter annual CTC and deduction percentages. Estimates pre-tax in-hand salary only (excludes employer PF, gratuity, variable pay, and income tax).',
    fields: [
      { name: 'annualCtc', label: 'Annual CTC', type: 'number', prefix: '₹', placeholder: 'e.g. 1200000', min: '1' },
      { name: 'basicPercent', label: 'Basic Salary (% of CTC)', type: 'number', suffix: '%', defaultValue: '40', min: '10', max: '100' },
      { name: 'pfPercent', label: 'Employee PF (% of Basic)', type: 'number', suffix: '%', defaultValue: '12', min: '0', max: '50' },
      { name: 'professionalTax', label: 'Annual Professional Tax', type: 'number', prefix: '₹', defaultValue: '2400', min: '0' },
    ],
  },
  'marks-percentage-calculator': {
    submitLabel: 'Calculate Percentage',
    emptyText: 'Enter marks obtained and total maximum marks.',
    fields: [
      { name: 'obtained', label: 'Marks Obtained', type: 'number', placeholder: 'e.g. 425', min: '0' },
      { name: 'total', label: 'Total Maximum Marks', type: 'number', placeholder: 'e.g. 500', min: '1' },
    ],
  },
  'grade-calculator': {
    submitLabel: 'Find Grade',
    emptyText: 'Enter your percentage score (0–100).',
    fields: [{ name: 'percentage', label: 'Score Percentage', type: 'number', suffix: '%', placeholder: 'e.g. 84', min: '0', max: '100' }],
  },
  'exam-countdown': {
    submitLabel: 'Calculate Days Left',
    emptyText: 'Enter your exam name and date.',
    fields: [
      { name: 'examName', label: 'Exam Name', type: 'text', placeholder: 'e.g. Semester Finals', defaultValue: 'Exam' },
      { name: 'examDate', label: 'Exam Date', type: 'date' },
    ],
  },
  'mileage-calculator': {
    submitLabel: 'Calculate Mileage',
    emptyText: 'Enter distance travelled and fuel consumed.',
    fields: [
      { name: 'distanceKm', label: 'Distance Travelled', type: 'number', suffix: 'km', placeholder: 'e.g. 450', min: '0.1' },
      { name: 'fuelLitres', label: 'Fuel Consumed', type: 'number', suffix: 'L', placeholder: 'e.g. 25', min: '0.1' },
      { name: 'fuelPrice', label: 'Fuel Price (Optional)', type: 'number', prefix: '₹', defaultValue: '100', min: '0' },
    ],
  },
  'trip-budget-calculator': {
    submitLabel: 'Calculate Trip Budget',
    emptyText: 'Enter your trip expense estimates.',
    fields: [
      { name: 'transportCost', label: 'Total Transport Cost', type: 'number', prefix: '₹', defaultValue: '0', min: '0' },
      { name: 'stayPerNight', label: 'Stay Cost per Night', type: 'number', prefix: '₹', defaultValue: '0', min: '0' },
      { name: 'nights', label: 'Number of Nights', type: 'number', defaultValue: '2', min: '0', step: '1' },
      { name: 'foodPerDay', label: 'Food Cost per Day', type: 'number', prefix: '₹', defaultValue: '500', min: '0' },
      { name: 'days', label: 'Number of Days', type: 'number', defaultValue: '3', min: '1', step: '1' },
      { name: 'miscCost', label: 'Miscellaneous / Entry Fees', type: 'number', prefix: '₹', defaultValue: '0', min: '0' },
      { name: 'passengers', label: 'Travellers', type: 'number', defaultValue: '1', min: '1', step: '1' },
    ],
  },
  'expense-splitter': {
    submitLabel: 'Split Expense',
    emptyText: 'Enter total bill amount and number of people.',
    fields: [
      { name: 'totalAmount', label: 'Total Bill Amount', type: 'number', prefix: '₹', placeholder: 'e.g. 2400', min: '1' },
      { name: 'peopleCount', label: 'Number of People', type: 'number', defaultValue: '4', min: '1', step: '1' },
      { name: 'tipPercent', label: 'Optional Tip (%)', type: 'number', suffix: '%', defaultValue: '0', min: '0', max: '100' },
    ],
  },
  'electricity-cost-estimator': {
    submitLabel: 'Estimate Bill',
    emptyText: 'Enter units consumed (kWh) and tariff rate.',
    fields: [
      { name: 'unitsKwh', label: 'Units Consumed', type: 'number', suffix: 'kWh', placeholder: 'e.g. 250', min: '0' },
      { name: 'ratePerUnit', label: 'Average Rate per Unit', type: 'number', prefix: '₹', defaultValue: '7', min: '0' },
      { name: 'fixedCharge', label: 'Monthly Fixed Charge', type: 'number', prefix: '₹', defaultValue: '100', min: '0' },
    ],
  },
  'appliance-consumption-calculator': {
    submitLabel: 'Calculate Usage',
    emptyText: 'Enter appliance wattage, daily hours, and tariff.',
    fields: [
      { name: 'watts', label: 'Appliance Power', type: 'number', suffix: 'W', placeholder: 'e.g. 1500', min: '1' },
      { name: 'hoursPerDay', label: 'Usage per Day', type: 'number', suffix: 'hrs', placeholder: 'e.g. 6', min: '0.1', max: '24' },
      { name: 'days', label: 'Number of Days', type: 'number', defaultValue: '30', min: '1', max: '366', step: '1' },
      { name: 'ratePerKwh', label: 'Electricity Rate', type: 'number', prefix: '₹', defaultValue: '7', min: '0' },
    ],
  },
  'paint-quantity-calculator': {
    submitLabel: 'Calculate Paint',
    emptyText: 'Enter wall area, coats, and paint coverage.',
    fields: [
      { name: 'areaSqFt', label: 'Total Wall Area', type: 'number', suffix: 'sq ft', placeholder: 'e.g. 800', min: '1' },
      { name: 'coats', label: 'Number of Coats', type: 'number', defaultValue: '2', min: '1', max: '10', step: '1' },
      { name: 'coverageSqFtPerLitre', label: 'Coverage per Litre', type: 'number', suffix: 'sq ft/L', defaultValue: '100', min: '1' },
    ],
  },
  'room-area-calculator': {
    submitLabel: 'Calculate Area',
    emptyText: 'Enter room length and width.',
    fields: [
      { name: 'length', label: 'Room Length', type: 'number', placeholder: 'e.g. 12', min: '0.1' },
      { name: 'width', label: 'Room Width', type: 'number', placeholder: 'e.g. 10', min: '0.1' },
      {
        name: 'unit',
        label: 'Dimension Unit',
        type: 'select',
        defaultValue: 'ft',
        options: [
          { value: 'ft', label: 'Feet (ft)' },
          { value: 'm', label: 'Metres (m)' },
        ],
      },
      { name: 'wastePercent', label: 'Flooring Waste Allowance (%)', type: 'number', suffix: '%', defaultValue: '5', min: '0', max: '100' },
    ],
  },
  'age-calculator': {
    submitLabel: 'Calculate Age',
    emptyText: 'Select your date of birth.',
    fields: [
      { name: 'birthDate', label: 'Date of Birth', type: 'date' },
      { name: 'targetDate', label: 'Age at Date (Optional, defaults to today)', type: 'date' },
    ],
  },
  'date-difference-calculator': {
    submitLabel: 'Calculate Difference',
    emptyText: 'Select start and end dates.',
    fields: [
      { name: 'startDate', label: 'Start Date', type: 'date' },
      { name: 'endDate', label: 'End Date', type: 'date' },
    ],
  },
};
