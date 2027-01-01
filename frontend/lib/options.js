// The values must match the choices in internlancer/job/models.py.

export const JOB_TYPES = ["Permanent", "Internship", "Freelancing"];

export const EDUCATION = [
  { value: "Bachelors", label: "Bachelors" },
  { value: "Masters", label: "Masters" },
  { value: "Phd", label: "PhD" },
];

export const INDUSTRIES = [
  "Information Technology",
  "Business",
  "Banking",
  "Education",
  "Telecommunication",
  "Others",
];

export const EXPERIENCE = [
  { value: "No Experience", label: "No experience" },
  { value: "1 Year", label: "1 year" },
  { value: "2 Years", label: "2 years" },
  { value: "5 Years above", label: "5 years or more" },
];

export const SALARY_RANGES = [
  { value: "1-50000", label: "Up to ₹50,000" },
  { value: "50000-100000", label: "₹50,000 to ₹1,00,000" },
  { value: "100000-200000", label: "₹1,00,000 to ₹2,00,000" },
  { value: "200000-500000", label: "₹2,00,000 to ₹5,00,000" },
  { value: "500000-10000000", label: "Over ₹5,00,000" },
];
