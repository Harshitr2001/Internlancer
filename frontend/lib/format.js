const TIME_ZONE = "Asia/Kolkata";

const dateFormat = new Intl.DateTimeFormat("en-IN", { dateStyle: "medium", timeZone: TIME_ZONE });
const inputDateFormat = new Intl.DateTimeFormat("en-CA", { timeZone: TIME_ZONE });
const moneyFormat = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 0,
});

export function formatDate(value) {
  return dateFormat.format(new Date(value));
}

export function formatMoney(value) {
  return moneyFormat.format(value);
}

/** Turn a timestamp into the YYYY-MM-DD that a date input needs. */
export function toDateInput(value) {
  return inputDateFormat.format(new Date(value));
}

/** The last moment of the chosen day in India, where the jobs are posted. */
export function endOfDay(date) {
  return `${date}T23:59:59+05:30`;
}
