import jwt from "jsonwebtoken";

const SECRET = process.env["SESSION_SECRET"] || process.env["JWT_SECRET"] || "kumbh-dev-secret-change-me";

export interface JwtPayload {
  uid: number;
  phone: string;
}

export function signToken(payload: JwtPayload): string {
  return jwt.sign(payload, SECRET, { expiresIn: "30d" });
}

export function verifyToken(token: string): JwtPayload | null {
  try {
    const decoded = jwt.verify(token, SECRET) as JwtPayload;
    return decoded;
  } catch {
    return null;
  }
}
