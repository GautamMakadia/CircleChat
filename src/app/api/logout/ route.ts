import { deleteSession } from "@/lib/session";
import { NextRequest, NextResponse } from "next/server";

export async function GET(req: NextRequest) {
    const { searchParams } = new URL(req.url)
    const callbackUrl = searchParams.get("callbackUrl")

    if (await deleteSession()) {
        const referer = req.headers.get('referer');

        return NextResponse.redirect(callbackUrl || new URL('/', req.url))
    }

    return NextResponse.redirect('/')
}