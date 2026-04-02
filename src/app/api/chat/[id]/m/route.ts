import * as messageService from "@/service/messages.service";

export async function GET(request: Request, ctx: RouteContext<"/api/chat/[id]/m">) {

    const { id } = await ctx.params;

    const messages = await messageService.findMessagesByChatId(id);

    return new Response(JSON.stringify(messages), {
        status: 200,
        headers: {
            "Content-Type": "application/json"
        }
    });
}