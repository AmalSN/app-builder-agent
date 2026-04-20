import bcrypt from "bcrypt";

/**
 * Hash a plaintext password using bcrypt.
 *
 * Uses a cost factor (salt rounds) of 10.
 */
export async function hashPassword(plain: string): Promise<string> {
  return bcrypt.hash(plain, 10);
}

/**
 * Verify a plaintext password against a stored bcrypt hash.
 */
export async function verifyPassword(
  plain: string,
  hash: string
): Promise<boolean> {
  return bcrypt.compare(plain, hash);
}
