import 'server-only'
import { cookies } from 'next/headers'
import { createToken } from './auth'
import { NextRequest } from 'next/server'

export async function createSession(userId: string) {
    const expiresAt = new Date(Date.now() + (7 * 24 * 60 * 60 * 1000))
    const session = createToken(userId)
    const cookieStore = await cookies()
    
    cookieStore.set("session", session, {
        httpOnly: true,
        expires: expiresAt,
        sameSite: 'lax',
        path: "/",
        secure: false
    })
}


export function getSession(request:NextRequest) {
    return request.cookies.get("session")?.value
}

export async function deleteSession(request:NextRequest) {
    const cookieStore = await cookies()
    cookieStore.delete("session")
}