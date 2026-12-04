/*
 * Viva: Formats dates and times in Asia/Karachi and money in PKR.
 * Order deadlines are sent with a timezone offset, and prices retain two decimal places so the screen shows the exact amount.
 */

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
const formTime = new Intl.DateTimeFormat("sv-SE", {
  timeZone: campusZone, year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit",
});

export const money = (price) => moneyFormat.format(price);
export const campusTime = (date) => dateTime.format(new Date(date));
export const campusDate = (date) => dateOnly.format(new Date(date));
export const campusInput = (date) => formTime.format(new Date(date)).replace(" ", "T");
export const campusTimestamp = (input) => input + "+05:00";
