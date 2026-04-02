import { createSession } from "@/lib/session"
import * as authService from "@/service/auth.service"
import { NextRequest, NextResponse } from "next/server"

export async function POST(request: NextRequest) {
    const { email, password } = await request.json()

    try {
        const result = await authService.login(email, password)
        
        if (!result.ok) {
            console.log(result)
            return NextResponse.json(result, { status: 401 })
        }
        
        await createSession(result.userId)

        return NextResponse.json({ ok: true })
    } catch (error) {
        const err = error as Error

        console.log(err)

        return NextResponse.json(
            { error: "Somthing went wrong." },
            { status: 500 }
        )
    }



}