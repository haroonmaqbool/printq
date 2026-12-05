// PrintQ - CSCS342 Web Application Development
// Haroon Maqbool (271047778), Muhammad Bin Saleem (271048371)
//
// Date (Karachi time) and PKR money formatting.

export const campusZone = "Asia/Karachi";
const moneyFormat = new Intl.NumberFormat("en-PK", {
  style: "currency",
  currency: "PKR",
  currencyDisplay: "code",
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});
const dateTime = new Intl.DateTimeFormat("en-GB", { dateStyle: "medium", timeStyle: "short", timeZone: campusZone });
const dateOnly = new Intl.DateTimeFormat("en-GB", { dateStyle: "medium", timeZone: campusZone });

export const money = (price) => moneyFormat.format(price);
export const campusTime = (date) => dateTime.format(new Date(date));
export const campusDate = (date) => dateOnly.format(new Date(date));
// Pakistan time is always UTC+5 (no daylight saving)
const campusOffset = 5 * 60 * 60 * 1000;

// date input value "YYYY-MM-DDTHH:MM" in campus time
export const campusInput = (date) => new Date(new Date(date).getTime() + campusOffset).toISOString().slice(0, 16);
// back from the date input to a time Django understands
export const campusTimestamp = (input) => input + "+05:00";
