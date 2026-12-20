export function isValidGmail(email: string): boolean {
  if (!email) return false;
  if (!email.endsWith('@gmail.com')) return false;
  const first = email.charAt(0);
  return first >= 'a' && first <= 'z';
}

export function isValidPassword(password: string): boolean {
  if (!password || password.length < 6) return false;
  return /^[A-Za-z0-9]+$/.test(password);
}
