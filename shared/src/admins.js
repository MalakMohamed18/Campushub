
export const ADMIN_EMAILS = [
  'malakmohamedalib4@gmail.com', // Malak: the account that can open the seller dashboard
];

export const isAdminEmail = (email) =>
  Boolean(email) &&
  ADMIN_EMAILS.some((admin) => admin.trim().toLowerCase() === String(email).trim().toLowerCase());
