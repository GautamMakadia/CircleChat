import * as chatService from "@/service/chat.service";
import { CreateDirectChat } from "@/types/chat";
import { SocketIOClient } from "@/types/socket";
import { headers } from "next/headers";
import { NextRequest, NextResponse } from "next/server";
import { io } from "socket.io-client";

export async function GET() {
    try {
        const userId = (await headers()).get("x-user-id")!

        const chats = await chatService.findAllChatByUserId(userId)
        return NextResponse.json(chats)
    } catch {
        return NextResponse.json("Error While Fetcing Chats", { status: 500 })
    }
}



export async function POST(request: NextRequest) {
    const userId = (await headers()).get("x-user-id")!
    const { themId }: CreateDirectChat = await request.json()
    const socket: SocketIOClient = io({ withCredentials: true })

    try {
        const chat = await chatService.checkDirectChatExistOrNot(userId, themId)

        if (chat) {
            const data = await chatService.findChatById(chat.id)
            return NextResponse.json(data)
        }

        console.log({ userId, themId })
        const newChat = await chatService.createDirectChat(userId, themId)

        socket.emit("createDirectChat", )
        return NextResponse.json(newChat)
    } catch (err) {
        console.log(err as Error)
        if (err instanceof Error) {
            return NextResponse.json(err.message, { status: 500 })
        }
    }
}