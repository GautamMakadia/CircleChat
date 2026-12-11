import { headers } from "next/headers";
import * as messageService from "@/service/messages.service";
import * as chatService from "@/service/chat.service"
import { Suspense } from "react";
import Link from "next/link";
import { ChatView } from "./_component/ChatView";
import { ChatHero } from "./_component/ChatHero";

interface ChatPageProps {
    params: Promise<{ chatId: string }>;
}

export default async function ChatPage({ params }: ChatPageProps) {
    const { chatId } = await params;
    const userId = (await headers()).get("x-user-id")!;
    const chatExist = await chatService.findChatById(chatId)

    if (!chatExist) {
        return <div className="flex flex-col h-dvh text-4xl items-center justify-center">
            <span>Invalid Chat</span>
            <Link className="text-gray-400 underline" href={"/chat"} >Go Back</Link>
        </div>
    }
    
    const messages = await messageService.findMessagesByChatId(chatId);
    const chat = await chatService.getChatByIdAndUser(chatId, userId)

    return (
        <Suspense fallback={<span>Fetchig Chat...</span>}>
            <div className="flex flex-col items-center h-full">
                <div id="chat-topbar"
                    className="flex flex-row items-center gap-2 p-1 w-full border-b bg-gray-100 border-b-gray-300">
                    <ChatHero chat={chat} />
                </div>
                <ChatView userId={userId} initialMessages={messages} />
            </div>
        </Suspense>
    );
}



