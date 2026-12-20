import { SignJWT, jwtVerify } from 'jose';

export const CANDIDATE_COOKIE = 'tb_candidate_session';
export const ADMIN_COOKIE = 'tb_admin_session';

const secretKey = new TextEncoder().encode(
  process.env.JWT_SECRET || 'talentbridge_fallback_secret_key_2026'
);

export interface CandidateSessionPayload {
  sub: string;
  email: string;
  fullName: string;
  role: 'candidate';
}

export interface AdminSessionPayload {
  sub: string;
  email: string;
  name: string;
  role: 'admin';
}

export async function signCandidateToken(payload: CandidateSessionPayload): Promise<string> {
  return new SignJWT({ ...payload })
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime('7d')
    .sign(secretKey);
}

export async function verifyCandidateToken(
  token?: string
): Promise<CandidateSessionPayload | null> {
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, secretKey);
    if (payload.role !== 'candidate') return null;
    return payload as unknown as CandidateSessionPayload;
  } catch {
    return null;
  }
}

export async function signAdminToken(payload: AdminSessionPayload): Promise<string> {
  return new SignJWT({ ...payload })
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime('1d')
    .sign(secretKey);
}

export async function verifyAdminToken(
  token?: string
): Promise<AdminSessionPayload | null> {
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, secretKey);
    if (payload.role !== 'admin') return null;
    return payload as unknown as AdminSessionPayload;
  } catch {
    return null;
  }
}