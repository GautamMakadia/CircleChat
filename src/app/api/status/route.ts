import { NextRequest, NextResponse } from "next/server";
import * as statusService from '@/service/status.service'
import { headers } from "next/headers";
import { StatusContent } from "@/types/status";
import * as cuid from "@paralleldrive/cuid2"
import {saveStatusFile } from "@/lib/file";


export async function GET(req: NextRequest) {
    const userId = (await headers()).get("x-user-id")
    const status = await statusService.findAllStatus(userId!)
    return NextResponse.json(status)
}

export async function POST(req: NextRequest) {
    try {

        const userId = (await headers()).get("x-user-id")!

        const contentType = req.headers.get("content-type") || ""
        let newContent: StatusContent
        const now = new Date()
        const expiresAfter = new Date(now.getTime() + 24 * 60 * 60 * 1000);

        if (contentType.includes("application/json")) {
            const body = await req.json()

            if (body.type !== 'text' || !body.text) {
                return new NextResponse("Invalid text payload", { status: 400 })
            }

            newContent = {
                id: cuid.createId(),
                type: "text",
                src: body.text,
                duration: body.duration || 5, // Default to 5 seconds
                createdAt: now.toISOString(),
                expiresAfter: expiresAfter.toISOString()
            };
        }
        else if (contentType.includes("multipart/form-data")) {
            const formData = await req.formData();
            const file = formData.get("file") as File;
            const duration = parseInt(formData.get("duration") as string) || 5;

            const fileId = cuid.createId()

            newContent = {
                id: fileId,
                type: file.type.startsWith('video/') ? "video" : "image",
                src: await saveStatusFile(fileId, file),
                duration: duration,
                createdAt: now.toISOString(),
                expiresAfter: expiresAfter.toISOString()
            }


        } else {
            return new NextResponse("Unsupported Content Type", { status: 415 });
        }

        const updatedStatus = await statusService.createStatus(userId, [newContent]);
        return NextResponse.json(updatedStatus, { status: 201 });

    } catch (error) {
        console.error(error);
        return new NextResponse("Internal Server Error", { status: 500 });
    }
}