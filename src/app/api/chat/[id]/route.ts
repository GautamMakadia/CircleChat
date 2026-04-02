import * as chatService from "@/service/chat.service"
import { headers } from "next/headers";
import { NextResponse } from "next/server";

export async function GET(request: Request, ctx: RouteContext<"/api/chat/[id]">) {
    const { id } = await ctx.params;

    const chat = await chatService.findChatById(id)

    if (!chat) return NextResponse.json(null, { status: 404 })

    return NextResponse.json(chat);
}