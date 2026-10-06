import "server-only";
import bcrypt from "bcryptjs";
import { createHash, randomBytes } from "crypto";

const BCRYPT_COST = 12;

/** Hash seguro (bcrypt, custo 12). Senhas nunca são armazenadas em texto puro. */
export function hashPassword(plain: string): Promise<string> {
  return bcrypt.hash(plain, BCRYPT_COST);
}

export function verifyPassword(plain: string, hash: string): Promise<boolean> {
  return bcrypt.compare(plain, hash);
}

/** Hash "falso" usado para equalizar o tempo de resposta quando o e-mail não existe. */
let dummyHash: Promise<string> | null = null;
export async function burnPasswordCheck(plain: string) {
  dummyHash ??= bcrypt.hash("learnivity-timing-equalizer", BCRYPT_COST);
  await bcrypt.compare(plain, await dummyHash);
}

/** Token aleatório para redefinição de senha + seu hash para armazenamento. */
export function generateResetToken() {
  const token = randomBytes(32).toString("base64url");
  return { token, tokenHash: sha256(token) };
}

export function sha256(value: string): string {
  return createHash("sha256").update(value).digest("hex");
}
