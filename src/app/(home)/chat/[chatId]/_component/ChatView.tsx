"use client";

import { DefaultProps } from "@/types/html";
import { MessageMap, MessageResponse } from "@/types/message";
import { useEffect, useReducer, useRef, useState } from "react";
import { useParams } from "next/navigation";
import { MessageList } from "./MessageList";
import { useSocket } from "@/context/SocketContext";
import { MessageInput } from "./MessageInput";


type RedecuerAction = | { type: 'new_map', payload: MessageMap } | { type: 'add_message', payload: MessageResponse }

function messageMapReducer(prevState: MessageMap[], action: RedecuerAction): MessageMap[] {
    switch (action.type) {
        case 'new_map':
            return [...prevState, action.payload];

        case 'add_message':
            const message = action.payload
            const last = prevState.at(-1)

            if (last && last.senderId == message.senderId) {
                const updatedMap: MessageMap = {
                    ...last,
                    messages: [...last.messages, message]
                }

                return [...prevState.slice(0, -1), updatedMap]
            }

            return [...prevState, {
                senderId: message.senderId,
                senderName: message.sender.name,
                profile: message.sender.profile,
                messages: [message]
            }];

        default:
            return prevState;
    }
}

interface ChatViewProp extends DefaultProps {
    userId: string;
    initialMessages: MessageMap[];
}

export function ChatView({ userId, initialMessages }: ChatViewProp) {
    const { chatId } = useParams<{ chatId: string }>();
    const [messageMap, setMessageMap] = useReducer(messageMapReducer, initialMessages);
    const [socketError, setSocketError] = useState('');
    const messagesEndRef = useRef<HTMLDivElement>(null);
    const socket = useSocket()
    const handleNewMessage = (message: MessageResponse) => {
        setMessageMap({ type: 'add_message', payload: { ...message } })
    };

    useEffect(() => {
        socket?.emit("joinChat", chatId);
        socket?.on("newMessage", handleNewMessage);


        socket?.on("connect_error", (err) => {
            setSocketError(err.message);
        });

        return () => {
            socket?.off("newMessage", handleNewMessage)
            socket?.emit("leaveChat", chatId);
        };
    }, [chatId, socket]);

    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }, [messageMap]);


    return (
        <div className="flex flex-col flex-1 overflow-auto w-4xl">

            <div id="message-container" className={`grow overflow-y-scroll flex flex-col gap-5 rounded-2xl p-3`}>
                <MessageList messagesMap={messageMap} userId={userId} />
                <div ref={messagesEndRef} />
            </div>

            <MessageInput messagesEndRef={messagesEndRef} />
        </div>
    );
}