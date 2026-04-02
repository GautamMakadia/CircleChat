import { prisma } from "@/lib/prisma"
import { readFile } from "fs/promises"

import { headers } from "next/headers"
import { NextResponse } from "next/server"
import path from "path"

export async function GET(req: Request, ctx: RouteContext<"/api/files/[id]">) {
    const { id } = await ctx.params
    const userId = (await headers()).get("x-user-id")

    const filePath = path.join(process.cwd(), 'data', id)

    try {
        const media = await prisma.media.findUnique({ where: { id } })

        if (!media) {
            return NextResponse.json({ error: "No file found!" }, { status: 404 })
        }

        const fileBuffer = await readFile(filePath)

        return new NextResponse(fileBuffer, {
            headers: {
                "Content-Type": media.mimeType || "application/octet-stream",
                "Content-Disposition": `attachment; filename="${media.originalName}.${media.ext}"`,
                "Content-Length": fileBuffer.length.toString(),
            }
        })
    } catch (err) {
        console.log(err)
        return NextResponse.json("Error", { status: 501 })
    }
}