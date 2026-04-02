"use client"

import { Chat } from "@/prisma/generated/client"
import { ChatData, ChatResult } from "@/types/chat"
import { UserCircleIcon, X, Users, Info } from "lucide-react"
import Image from "next/image"
import { useEffect, useRef, useState } from "react"

// Extend the Prisma Chat type to include the joined participants data
// Adjust this type based on your exact Prisma schema relations


export function ChatHero({ chat }: { chat: ChatData }) {
    const [isOpen, setIsOpen] = useState(false)
    const dialogRef = useRef<HTMLDivElement>(null)

    // Close on escape key
    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            if (e.key === "Escape") setIsOpen(false)
        }
        if (isOpen) window.addEventListener("keydown", handleKeyDown)
        return () => window.removeEventListener("keydown", handleKeyDown)
    }, [isOpen])

    return (
        <>
            {/* Trigger Button */}
            <div
                onClick={() => setIsOpen(true)}
                className="inline-flex gap-3 items-center outline outline-transparent hover:bg-gray-400/10 hover:outline hover:outline-gray-200 p-2 pr-4 rounded-2xl cursor-pointer transition-all">
                {chat.profile ? (
                    <Image
                        width={48}
                        height={48}
                        alt="chat profile"
                        src={chat.profile}
                        unoptimized
                        className="size-12 rounded-full object-cover outline outline-gray-300 bg-white"
                    />
                ) : (
                    <div className="flex items-center justify-center size-12 bg-gray-200 rounded-full text-gray-500">
                        {chat.isGroup ? <Users size={24} /> : <UserCircleIcon size={32} />}
                    </div>
                )}
                <div className="flex flex-col">
                    <span className="text-xl text-gray-800 font-semibold leading-tight">{chat.name}</span>
                    {chat.isGroup && (
                        <span className="text-xs text-gray-500 font-medium">
                            {chat.members?.length || 0} members
                        </span>
                    )}
                </div>
            </div>

            {/* Dialog Modal */}
            {isOpen && (
                <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
                    {/* Click outside to close */}
                    <div className="absolute inset-0 cursor-pointer" onClick={() => setIsOpen(false)} />

                    <div
                        ref={dialogRef}
                        className="relative w-full max-w-md bg-white rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[85vh] animate-in fade-in zoom-in-95 duration-200"
                    >
                        {/* Close Button */}
                        <button
                            onClick={() => setIsOpen(false)}
                            className="absolute top-4 right-4 p-2 rounded-full bg-gray-100 text-gray-600 hover:bg-gray-200 hover:text-gray-900 transition-colors z-10"
                        >
                            <X size={20} className="stroke-[2.5]" />
                        </button>

                        {/* Header Section */}
                        <div className="flex flex-col items-center justify-center pt-10 pb-6 px-6 bg-gray-50/50 border-b border-gray-100">
                            {chat.profile ? (
                                <Image
                                    width={120}
                                    height={120}
                                    alt="chat profile"
                                    src={chat.profile}
                                    unoptimized
                                    className="size-28 rounded-full object-cover ring-4 ring-white shadow-md mb-4"
                                />
                            ) : (
                                <div className="flex items-center justify-center size-28 bg-gray-100 rounded-full text-gray-400 ring-4 ring-white shadow-md mb-4">
                                    {chat.isGroup ? <Users size={56} /> : <UserCircleIcon size={64} />}
                                </div>
                            )}

                            <h2 className="text-2xl font-bold text-gray-900 text-center">{chat.name}</h2>
                            <span className="text-sm font-medium text-blue-600 bg-blue-50 px-3 py-1 rounded-full mt-2">
                                {chat.isGroup ? "Group Chat" : "Direct Message"}
                            </span>
                        </div>

                        {/* Scrollable Content Body */}
                        <div className="flex flex-col overflow-y-auto p-6 gap-6">

                            {/* Description (If Group and has description) */}
                            {chat.isGroup && chat.description && (
                                <div className="flex flex-col gap-2">
                                    <div className="flex items-center gap-2 text-gray-500 font-semibold text-sm uppercase tracking-wider">
                                        <Info size={16} />
                                        <span>Description</span>
                                    </div>
                                    <p className="text-gray-700 bg-gray-50 p-3 rounded-xl border border-gray-100">
                                        {chat.description}
                                    </p>
                                </div>
                            )}

                            {/* Participants List */}
                            {chat.isGroup && chat.members && chat.members.length > 0 && (
                                <div className="flex flex-col gap-3">
                                    <div className="flex items-center gap-2 text-gray-500 font-semibold text-sm uppercase tracking-wider">
                                        <Users size={16} />
                                        <span>Members ({chat.members.length})</span>
                                    </div>

                                    <div className="flex flex-col gap-2">
                                        {chat.members.map((member) => (
                                            <div
                                                key={member.id}
                                                className="flex items-center gap-3 p-2 rounded-xl hover:bg-gray-50 transition-colors"
                                            >
                                                {member.profile ? (
                                                    <Image
                                                        width={40}
                                                        height={40}
                                                        alt={member.name}
                                                        src={member.profile}
                                                        unoptimized
                                                        className="size-10 rounded-full object-cover bg-gray-100 border border-gray-200"
                                                    />
                                                ) : (
                                                    <div className="flex items-center justify-center size-10 bg-blue-100 text-blue-700 font-bold rounded-full">
                                                        {member.name.charAt(0).toUpperCase()}
                                                    </div>
                                                )}

                                                <div className="flex flex-col flex-1 min-w-0">
                                                    <span className="font-medium text-gray-900 truncate">
                                                        {member.name}
                                                    </span>
                                                </div>

                                                {member.isAdmin && (
                                                    <span className="text-xs font-bold text-emerald-700 bg-emerald-100 px-2 py-1 rounded-md">
                                                        Admin
                                                    </span>
                                                )}
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}

                            {/* Direct Message - Simple details */}
                            {!chat.isGroup && (
                                <div className="flex flex-col items-center justify-center py-8 text-center gap-2">
                                    <p className="text-gray-500">
                                        This is a direct message between you and {chat.name}.
                                    </p>
                                </div>
                            )}

                        </div>
                    </div>
                </div>
            )}
        </>
    )
}