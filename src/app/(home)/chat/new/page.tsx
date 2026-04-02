"use client"
import { useState } from "react";
import { BackButton } from "./_ui/BackButton";
import { ChatType } from "@/prisma/generated/enums";
import { DirectChat } from "./_ui/DirectChat";
import { GroupChatForm } from "./_ui/GroupChatForm";
import { Gruppo } from "next/font/google";

export default function NewChat() {
    const [isGroup, setIsGroup] = useState(false)

    return <div className="relative h-dvh w-full flex flex-col items-center gap-5 p-3">
        <BackButton />
        <header className="text-6xl text-gray-800">Start New Chat</header>
        <div className="w-3xl flex flex-col  gap-5">
            <div className="flex flex-row p-1 gap-2 items-center outline-2 outline-gray-300  rounded-full bg-white shadow-inner">
                <div
                    className={`${!isGroup ? "bg-blue-900 text-white hover:" : "text-black hover:cursor-pointer hover:bg-neutral-100 hover:outline-2 hover:outline-gray  outline-white"} p-1 w-full text-2xl font-medium text-center rounded-3xl  transition-all duration-300 ease-initial}`}
                    onClick={() => setIsGroup(false)}>
                    Direct
                </div>
                <div
                    className={`${isGroup ? "bg-blue-900 text-white hover:" : "text-black hover:cursor-pointer hover:bg-neutral-100 hover:outline-2 hover:outline-gray  outline-white"} p-1 w-full text-2xl font-medium text-center rounded-3xl transition-all duration-300 ease-initial`}
                    onClick={() => setIsGroup(true)}>
                    Group
                </div>
            </div>
        </div>
        {!isGroup ? <DirectChat /> : <GroupChatForm />}
    </div>
}

