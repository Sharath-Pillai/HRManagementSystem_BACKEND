/**
 * Payroll computation service
 * netSalary = basicSalary + bonus - (tax + insurance + other)
 */
export const computePayroll = ({ basicSalary, bonus = 0, deductions = {} }) => {
  const tax = deductions.tax || 0;
  const insurance = deductions.insurance || 0;
  const other = deductions.other || 0;
  const totalDeductions = tax + insurance + other;
  const netSalary = basicSalary + bonus - totalDeductions;

  return {
    basicSalary,
    bonus,
    deductions: { tax, insurance, other },
    totalDeductions,
    netSalary: Math.max(0, netSalary), // Cannot be negative
  };
};

/**
 * Calculate income tax slab (simplified Indian IT slab)
 */
export const calculateTax = (annualIncome) => {
  let tax = 0;
  if (annualIncome <= 250000) {
    tax = 0;
  } else if (annualIncome <= 500000) {
    tax = (annualIncome - 250000) * 0.05;
  } else if (annualIncome <= 1000000) {
    tax = 12500 + (annualIncome - 500000) * 0.2;
  } else {
    tax = 112500 + (annualIncome - 1000000) * 0.3;
  }
  return Math.round(tax / 12); // Monthly tax
};
