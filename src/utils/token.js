import jwt from 'jsonwebtoken';

const RESET_SECRET = process.env.RESET_PASSWORD_SECRET;

export function generateResetToken(userId) {
  return jwt.sign({ userId }, RESET_SECRET, { expiresIn: '15m' });
}

export function verifyResetToken(token) {
  try {
    return jwt.verify(token, RESET_SECRET);  // Must match the one used in generateResetToken
  } catch (err) {
    console.error("Reset token verification failed:", err.message);
    return null;
  }
}
