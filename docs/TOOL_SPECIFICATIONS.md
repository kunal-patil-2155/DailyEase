# Tool Specifications & Calculation Engine — DailyEase 2.0

## 1. Calculation Engine Principles & Contracts

1. **UI Independence:** All calculation functions live in `src/lib/calculators/` with zero DOM or browser API dependencies.
2. **Numeric Validation:** Validate numbers as numbers (not text sanitization). Reject empty inputs, non-numeric values, `NaN`, `Infinity`, invalid integers, negative values where prohibited, and out-of-range values.
3. **Precision & Formatting:** Do **not** round intermediate calculations unless mathematically required. Keep formatting (`Intl.NumberFormat('en-IN')`, `₹`) separate in `src/lib/utils/format.js`. Use `textContent` for any user-controlled DOM output.
4. **Standard Result Envelope:**
   - **Success:** `{ ok: true, data: { ... }, meta: { formula, assumptions } }`
   - **Error:** `{ ok: false, error: { code: '...', field: '...', message: '...' } }`
5. **Standard Error Codes:**
   - `REQUIRED_FIELD`, `INVALID_INPUT`, `OUT_OF_RANGE`, `DIVISION_BY_ZERO`, `INVALID_UNIT`, `UNSUPPORTED_OPERATION`.

---

## 2. P0 Calculator Specifications (All 8 Tools)

### 2.1 EMI Calculator (`src/lib/calculators/emi.js`)
- **Purpose:** Calculate monthly Equated Monthly Installment (EMI), total interest, and total payment for reducing-balance loans.
- **Inputs:** `principal` (number, `> 0`), `annualRate` (number, `0..100`), `tenureMonths` (integer, `1..600`).
- **Validation:** Reject `<= 0` principal, negative or `> 100` rate, non-integer or out-of-range tenure.
- **Formulas:** If `annualRate === 0`: `emi = principal / tenureMonths`. Else: `r = annualRate / 12 / 100`, `emi = (principal * r * (1 + r)^n) / ((1 + r)^n - 1)`. `totalPayment = emi * tenureMonths`, `totalInterest = totalPayment - principal`.
- **Outputs:** `monthlyEmi`, `totalInterest`, `totalPayment`, `principalPercent`, `interestPercent`.
- **Edge Cases & Rounding:** Handles `0%` interest cleanly. Keep full float precision for `totalPayment` and `totalInterest` before display rounding (2 decimals / nearest rupee).
- **Assumptions:** Monthly reducing-balance compounding; excludes processing fees/prepayments.
- **Example:** `principal = 1000000`, `annualRate = 8.5`, `tenureMonths = 240` -> `monthlyEmi ≈ ₹8,678.23`, `totalPayment ≈ ₹20,82,775.77`, `totalInterest ≈ ₹10,82,775.77`.

### 2.2 GST Calculator (`src/lib/calculators/gst.js`)
- **Purpose:** Add (exclusive) or remove (inclusive) Indian GST, with intra-state (CGST + SGST) or inter-state (IGST) breakdown.
- **Inputs:** `amount` (number, `> 0`), `gstRate` (number, `0..100`; presets 5%, 12%, 18%, 28% + custom), `mode` (`'exclusive' | 'inclusive'`), `supplyType` (`'intra' | 'inter'`).
- **Validation:** `amount > 0`, `gstRate` in `0..100`, valid `mode` and `supplyType`.
- **Formulas:**
  - Exclusive: `gstAmount = amount * (gstRate / 100)`, `totalAmount = amount + gstAmount`, `netAmount = amount`.
  - Inclusive: `netAmount = amount / (1 + gstRate / 100)`, `gstAmount = amount - netAmount`, `totalAmount = amount`.
  - Intra-state: `cgst = gstAmount / 2`, `sgst = gstAmount / 2`, `igst = 0`.
  - Inter-state: `igst = gstAmount`, `cgst = 0`, `sgst = 0`.
- **Outputs:** `netAmount`, `gstAmount`, `cgst`, `sgst`, `igst`, `totalAmount`.
- **Edge Cases & Rounding:** `0%` GST returns `gstAmount = 0`. Display rounded to 2 decimal places.
- **Assumptions:** Calculates tax strictly from the user-supplied rate; does not determine legal GST slab eligibility.
- **Example:** `amount = 1000`, `gstRate = 18`, `mode = 'exclusive'`, `supplyType = 'intra'` -> `netAmount = ₹1,000`, `cgst = ₹90`, `sgst = ₹90`, `totalAmount = ₹1,180`.

### 2.3 Percentage Calculator (`src/lib/calculators/percentage.js`)
- **Purpose:** Solve common percentage problems across three modes.
- **Inputs:** `mode` (`'of' | 'isWhatPercent' | 'change'`), `x` (number), `y` (number).
- **Validation:** Reject `NaN`/`Infinity`; return `DIVISION_BY_ZERO` if `y === 0` (`isWhatPercent`) or `x === 0` (`change`).
- **Formulas:**
  - `of`: `(x / 100) * y`
  - `isWhatPercent`: `(x / y) * 100`
  - `change`: `((y - x) / x) * 100`
- **Outputs:** `result`, `difference` (for `change`), `direction` (`'increase' | 'decrease' | 'none'`).
- **Edge Cases & Rounding:** `0%` of any number is `0`; `x === y` in `change` yields `0%` (`'none'`). Display up to 2 decimal places.
- **Assumptions:** Standard arithmetic percentages.
- **Example:** `mode = 'change'`, `x = 200`, `y = 250` -> `result = 25%`, `difference = 50`, `direction = 'increase'`.

### 2.4 Discount Calculator (`src/lib/calculators/discount.js`)
- **Purpose:** Calculate final price from a discount percentage, or find the discount percentage from original and final prices.
- **Inputs:**
  - Mode A (`'byPercent'`): `originalPrice` (`> 0`), `discountPercent` (`0..100`).
  - Mode B (`'byFinalPrice'`): `originalPrice` (`> 0`), `finalPrice` (`>= 0`, `<= originalPrice`).
- **Validation:** `originalPrice > 0`; `discountPercent` in `0..100`; `finalPrice` in `0..originalPrice` (rejects `finalPrice > originalPrice` with `OUT_OF_RANGE`).
- **Formulas:**
  - Mode A: `discountAmount = originalPrice * discountPercent / 100`, `finalPrice = originalPrice - discountAmount`.
  - Mode B: `discountAmount = originalPrice - finalPrice`, `discountPercent = (discountAmount / originalPrice) * 100`.
- **Outputs:** `originalPrice`, `discountAmount`, `discountPercent`, `finalPrice`.
- **Edge Cases & Rounding:** Handles `0%` discount (`finalPrice = originalPrice`) and `100%` discount (`finalPrice = 0`). Display rounded to 2 decimals.
- **Assumptions:** Single-tier discount before taxes.
- **Example:** `originalPrice = 2000`, `discountPercent = 25` -> `discountAmount = ₹500`, `finalPrice = ₹1,500`.

### 2.5 Attendance Calculator (`src/lib/calculators/attendance.js`)
- **Purpose:** Track current attendance percentage and classes needed/skippable against a configurable target.
- **Inputs:** `attended` (integer `>= 0`), `total` (integer `>= 1`, `attended <= total`), `targetPercent` (number, `> 0` and `< 100`, default `75`).
- **Validation:** `attended <= total`; `targetPercent` strictly between `0` and `100` (`OUT_OF_RANGE` otherwise).
- **Formulas:**
  - `currentPercent = (attended / total) * 100`
  - If `currentPercent < targetPercent`: `classesNeeded = Math.ceil((targetPercent * total - 100 * attended) / (100 - targetPercent))`
  - Else: `classesCanMiss = Math.floor((100 * attended - targetPercent * total) / targetPercent)`
- **Outputs:** `currentPercent`, `status` (`'safe' | 'shortage'`), `classesNeeded`, `classesCanMiss`.
- **Edge Cases & Rounding:** `100%` attendance (`attended === total`) works cleanly; `classesNeeded`/`classesCanMiss` are integers.
- **Assumptions:** Default `75%` is a common Indian college norm, **not** a universal legal requirement; users can configure their institution's target.
- **Example:** `attended = 30`, `total = 45`, `targetPercent = 75` -> `currentPercent = 66.67%`, `status = 'shortage'`, `classesNeeded = 15`.

### 2.6 CGPA Calculator (`src/lib/calculators/cgpa.js`)
- **Purpose:** Calculate credit-weighted CGPA for Indian university students on a configurable grading scale.
- **Inputs:** `subjects` (array of `{ gradePoint, credit }`), `maxScale` (number, default `10`, configurable e.g. `10` or `4`), `conversionFactor` (optional number, e.g., `9.5` or `10`, user-configurable).
- **Validation:** At least 1 subject; `credit > 0`; `gradePoint` in `0..maxScale`; `sum(credit) > 0` (`DIVISION_BY_ZERO` guard).
- **Formulas:** `cgpa = sum(gradePoint * credit) / sum(credit)`. Optional `estimatedPercent = cgpa * conversionFactor` (only if user enables/provides it).
- **Outputs:** `cgpa`, `totalCredits`, `subjectCount`, `estimatedPercent` (optional).
- **Edge Cases & Rounding:** Rejects 0-credit or negative-credit entries. Display CGPA to 2 decimal places.
- **Assumptions:** Grading scales and CGPA-to-percentage formulas vary by Indian university (e.g., CBSE, VTU, Mumbai University); any percentage conversion is strictly user-configured and labeled institution-specific.
- **Example:** `[{ gradePoint: 9, credit: 4 }, { gradePoint: 8, credit: 3 }]` -> `cgpa = 8.57`, `totalCredits = 7`.

### 2.7 Fuel Cost Calculator (`src/lib/calculators/fuel-cost.js`)
- **Purpose:** Estimate trip fuel required, total fuel cost, cost per person, and cost per km.
- **Inputs:** `distanceKm` (`> 0`), `mileageKmPerLitre` (`> 0`), `fuelPricePerLitre` (`> 0`), `passengers` (integer `>= 1`, default `1`).
- **Validation:** All numeric inputs `> 0`; `passengers` must be a positive integer (`INVALID_INPUT` if decimal or `< 1`).
- **Formulas:** `fuelRequiredLitres = distanceKm / mileageKmPerLitre`, `totalCost = fuelRequiredLitres * fuelPricePerLitre`, `costPerPerson = totalCost / passengers`, `costPerKm = totalCost / distanceKm`.
- **Outputs:** `fuelRequiredLitres`, `totalCost`, `costPerPerson`, `costPerKm`.
- **Edge Cases & Rounding:** Single passenger (`passengers = 1`) -> `costPerPerson === totalCost`. Display litres and currency to 2 decimals.
- **Assumptions:** Assumes constant average mileage; excludes tolls/parking.
- **Example:** `distanceKm = 300`, `mileageKmPerLitre = 15`, `fuelPricePerLitre = 100`, `passengers = 4` -> `fuelRequiredLitres = 20 L`, `totalCost = ₹2,000`, `costPerPerson = ₹500`, `costPerKm = ₹6.67`.

### 2.8 Unit Converter (`src/lib/calculators/unit-converter.js`)
- **Purpose:** Offline-compatible conversion across 6 everyday categories using a centralized conversion config.
- **Supported Categories & Units:**
  - **Length:** `mm`, `cm`, `m`, `km`, `in`, `ft`, `yd`, `mi`
  - **Weight/Mass:** `mg`, `g`, `kg`, `t` (metric ton), `oz`, `lb`
  - **Temperature:** `C` (Celsius), `F` (Fahrenheit), `K` (Kelvin) — handled via offset formulas, not pure scaling.
  - **Area:** `sq_m`, `sq_km`, `sq_ft`, `sq_yd`, `acre`, `hectare`
  - **Volume:** `ml`, `l`, `cu_m`, `fl_oz`, `gal` (US)
  - **Speed:** `mps` (m/s), `kmph` (km/h), `mph`
- **Inputs:** `category`, `fromUnit`, `toUnit`, `value` (number).
- **Validation:** `value` must be a finite number; `fromUnit` and `toUnit` must belong to `category` (`INVALID_UNIT` otherwise). Reject cross-category conversions.
- **Formulas:**
  - Linear categories: `baseValue = value * factor[fromUnit]`, `result = baseValue / factor[toUnit]`.
  - Temperature: convert `fromUnit` -> Celsius -> `toUnit` (e.g., `C = (F - 32) * 5/9`, `K = C + 273.15`).
- **Outputs:** `result`, `fromUnit`, `toUnit`, `category`.
- **Edge Cases & Rounding:** Negative temperatures supported; `fromUnit === toUnit` returns `value`. Format up to 6 significant decimals without trailing zeros.
- **Assumptions:** No external APIs; standard SI/imperial conversion factors.
- **Example:** `category = 'temperature'`, `fromUnit = 'C'`, `toUnit = 'F'`, `value = 100` -> `result = 212`.
