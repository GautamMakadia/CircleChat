import { prisma } from "@/lib/prisma"
import { readFile } from "fs/promises"

import { headers } from "next/headers"
import { NextResponse } from "next/server"
import path from "path"

export async function GET(req: Request, ctx: RouteContext<"/api/files/status/[id]">) {
    const { id } = await ctx.params
    
    try {

        const filePath = path.join(process.cwd(), 'data', 'status', id)
        const fileBuffer = await readFile(filePath)

        return new NextResponse(fileBuffer, {
            headers: {
                "Content-Type": "application/octet-stream",
                "Content-Length": fileBuffer.length.toString(),
            }
        })
    } catch (err) {
        console.log(err)
        return NextResponse.json("Error", { status: 501 })
    }
}