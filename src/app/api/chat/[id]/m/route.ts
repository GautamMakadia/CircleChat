import * as messageService from "@/service/messages.service";
import { NextResponse } from "next/server";

export async function GET(request: Request, ctx: RouteContext<"/api/chat/[id]/m">) {

    const { id } = await ctx.params;

    const messages = await messageService.findMessagesByChatId(id);

    return NextResponse.json(messages)
}