import { MessageMap } from "@/types/message"
import { MessageBubble } from "./MessageBubble"
import Image from "next/image"

export function MessageList({ messagesMap, userId }: { messagesMap: MessageMap[], userId: string }) {

    return <>
        {
            messagesMap.map((msgMap, index) => {
                const isMe = msgMap.senderId == userId
                const firstMsg = msgMap.messages.at(0)!
                const messages = msgMap.messages.slice(1)

                return (
                    <div 
                    key={`${msgMap.senderId}-${index}`} 
                    className={`flex ${isMe ? "flex-row-reverse self-end-safe" : "flex-row self-start"} gap-2.5 mb-5 items-start`}>

                        <div className="w-10 h-full shrink-0">
                            <div className={`sticky top-0 size-10 rounded-full flex flex-col items-center justify-center text-white ${isMe ? "bg-blue-700" : "bg-gray-700"}`}>
                                {
                                    msgMap.profile ? (
                                        <Image width={50} height={50} src={msgMap.profile} unoptimized alt="" className="object-cover rounded-full w-full h-full" />
                                    ) : (
                                        <span className="text-3xl">{msgMap.senderName.at(0)?.toUpperCase()}</span>
                                    )
                                }
                            </div>
                        </div>

                        <div className={`flex flex-col gap-1 w-full ${isMe && "items-end"}`}>
                            <MessageBubble key={firstMsg.id} isMe={isMe} message={firstMsg} senderName={msgMap.senderName} />
                            {
                                messages.map(msg => <MessageBubble key={msg.id} isMe={isMe} message={msg} />)
                            }
                        </div>
                    </div>
                )
            })

        }
    </>
}