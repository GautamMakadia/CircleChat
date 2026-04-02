import jwt, { type JwtPayload } from "jsonwebtoken"
import bcrypt from "bcrypt"
import { createHash } from "crypto"

export interface TokenPayload {
    id: string
}
const saltRound = 10
export type JwtTokenPayload = JwtPayload & TokenPayload

const getJwtExpiry = () => {
    const expiry = Number(process.env.JWT_EXPIRES_IN)
    if (!expiry) {
        throw new Error("JWT_EXPIRES_IN is not configured in enviroment variables")
    }
    return expiry
}

const getJwtSecret = (): string => {
    const secret = process.env.JWT_SECRET;
    if (!secret) {
        throw new Error('JWT_SECRET is not configured in environment variables');
    }
    return secret;
}

export function createToken(userId: string) {
    return jwt.sign({ id: userId }, getJwtSecret(), {
        algorithm: "HS256", expiresIn: getJwtExpiry()
    })
}

export function verifyToken(token: string) {
    return jwt.verify(token, getJwtSecret(), {
        algorithms: ["HS256",],
    }) as JwtTokenPayload
}

export const encodePassword = async (raw: string): Promise<string> => {
    return await bcrypt.hash(raw, saltRound)
}

export const verifyPassword = async (raw: string, hash: string): Promise<boolean> => {
    return await bcrypt.compare(raw, hash)
}

export function generateSha256(data: string) {
    return createHash('sha256')
        .update(data)
        .digest('hex'); // Returns the hash in hexadecimal format
}