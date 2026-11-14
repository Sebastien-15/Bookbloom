export const stringToDate = (date: string = "") => {
  let new_date = new Date(date);
  let today = new Date();
  return Math.ceil(
    (today.getTime() - new_date.getTime()) / (1000 * 60 * 60 * 24),
  );
};

export const formatDate = (date: Date) => {
  const months = [
    "Jan",
    "Feb",
    "Mar",
    "Apr",
    "May",
    "Jun",
    "Jul",
    "Aug",
    "Sep",
    "Oct",
    "Nov",
    "Dec",
  ];

  const day = date.getDate();

  const suffix =
    day % 10 === 1 && day !== 11
      ? "st"
      : day % 10 === 2 && day !== 12
        ? "nd"
        : day % 10 === 3 && day !== 13
          ? "rd"
          : "th";

  return `${months[date.getMonth()]}, ${day}${suffix} ${date.getFullYear()}`;
};

export const formatDateDB = (date: Date) => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
};
