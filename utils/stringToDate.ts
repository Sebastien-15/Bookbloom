export const stringToDate = (date: string = "") => {
  let new_date = new Date(date);
  let today = new Date();
  return Math.ceil(
    (today.getTime() - new_date.getTime()) / (1000 * 60 * 60 * 24),
  );
};
