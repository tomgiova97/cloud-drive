import crypto from 'crypto';
/**
 * Generates a cryptographically secure, fixed-length alphanumeric string.
 * @param length The exact number of characters for the output string.
 * @returns A fixed-length string of uppercase letters and numbers.
 */
export function generatePassword(length: number = 20): string {
  const charset = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
  let result = "";
  
  // Use Node's randomBytes for the server-side
  const randomBytes = crypto.randomBytes(length);

  for (let i = 0; i < length; i++) {
    // randomBytes[i] gives us a number between 0-255
    const randomIndex = randomBytes[i] % charset.length;
    result += charset[randomIndex];
  }

  return result;
}