"use client"

import { useSocket } from "@/context/SocketContext";
import { extractTime } from "@/lib/date";
import { fetcher } from "@/lib/fetcher";
import { Chat } from "@/prisma/generated/client"
import { DefaultProps } from "@/types/html";
import { SocketIOClient } from "@/types/socket";
import { MessageCirclePlus, UserCircleIcon } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { io } from "socket.io-client";
import useSWR from "swr";

export function ChatListView() {
    const { data: chats, isLoading, error, mutate } = useSWR<Chat[]>("/api/chat", fetcher)

    const [search, setSearch] = useState('')
    const socket = useSocket()

    const searchResult = useMemo(
        () => chats?.filter((chat) => chat.name?.toLowerCase().includes(search)),
        [chats, search]
    )

    const onNewChat = (chat: Chat) => {
        if (chats) {
            mutate([chat, ...chats])
        }
    }

    useEffect(() => {
        socket?.on("newChat", onNewChat)

        return () => {
            socket?.off("newChat", onNewChat)
        }
    })

    if (isLoading) {
        return <span className="w-full grow">Loading...</span>
    }

    if (!chats) {
        return <span>Somting Went Wrong</span>
    }


    return (
        <div className={`w-sm h-dvh flex flex-col relative border-r-2 border-gray-200 gap-2 p-3`}>
            <div className="flex flex-col gap-5 border-b-2 border-b-gray-100">
                <span className="text-6xl font-semibold text-gray-700">Chats</span>
                <div>
                    <input
                        type="text"
                        placeholder="Search"
                        onChange={(e) => setSearch(e.target.value)}
                        className="bg-white w-full p-2 px-4 rounded-full border border-gray-300
                        hover:outline-1 hover:outline-gray-400
                        focus:outline-2 focus:outline-blue-900 focus:outline-offset-2
                        shadow-inner shadow-gray-100 text-2xl text-gray-600 transition-all ease-in-out duration-75"
                    />
                </div>
            </div>


            <div className="flex flex-col gap-2 p-1 overflow-y-scroll no-scrollbar">
                <ChatList list={search.trim() ? searchResult : chats} />
            </div>


            <FloatingAddChatButton />
        </div>
    );
}

function ChatList({ list }: { list: Chat[] | undefined }) {
    const { chatId } = useParams<{ chatId: string }>()
    return list && list.map((chat) => (
        <ChatItem active={chatId == chat.id} key={chat.id} chat={chat} />
    ))
}

interface ChatItemProps extends DefaultProps {
    active: boolean
    chat: Chat;
}

function ChatItem({ id, chat, className, active }: ChatItemProps) {

    return (
        <Link
            id={id}
            key={id}
            href={`/chat/${chat.id}`}
            className={`h-fit w-full rounded-2xl p-2  ${active ? 'outline-2 outline-gray-300 bg-white' : "border-0 border-transparent outline-0 outline-transparent hover:outline-2 hover:outline-gray-200 hover:border-transparent hover:bg-white"} transition-all ease-linear duration-200 ${className}`}>

            <div className="group w-full flex flex-row items-center gap-2">
                <div className="flex items-center justify-center rounded-full">
                    {
                        chat.profile ? (
                            <Image width={50} height={50} alt="user profile" src={chat.profile} unoptimized className="size-10 object-cover rounded-full outline outline-gray-400 text-gray-700" />
                        ) : <UserCircleIcon className={`size-10 text-gray-700 ${active ? 'text-blue-800' : 'text-gray-600'}`} />
                    }
                </div>
                <div className="flex flex-col">
                    <p className="text-xl font-semibold text-gray-700">
                        {chat.name}
                    </p>
                    <p className="text-sm font-semibold text-gray-500">
                        {extractTime(chat.updatedAt)}
                    </p>
                </div>
            </div>
        </Link>
    );
}


function FloatingAddChatButton() {
    return <Link href={"/chat/new"} className="absolute flex flext-row gap-2 text-xl font-semibold items-center rounded-4xl  bottom-0 right-0 mb-5 mr-5 drop-shadow-md shadow-blue-700 outline-2 outline-blue-100 bg-blue-900 text-blue-50 p-4 hover:bg-blue-800 hover:cursor-pointer hover:rounded-3xl transition-all delay-75">
        <MessageCirclePlus className="size-7" />
        <span>New Chat</span>
    </Link >
}