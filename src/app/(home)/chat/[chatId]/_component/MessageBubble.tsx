"use client"

import { useState } from "react";
import Image from "next/image";
import { PlayCircle, FileText, Download } from "lucide-react";
import { extractTime } from "@/lib/date";
import { Messages } from "@/prisma/generated/client";
import { DefaultProps } from "@/types/html";
import { MediaContent, TextContent } from "@/types/message";
import MediaCarouselDialog from "./MediaCarouselDialog";

interface MessageBubbleProp extends DefaultProps {
    message: Messages;
    isMe: boolean;
    senderName?: string;
}

export function MessageBubble({
    id,
    className = "",
    message,
    isMe,
    senderName
}: MessageBubbleProp) {
    // Determine alignment and colors based on who sent the message
    const alignmentClass = isMe ? "justify-end" : "justify-start";
    const bubbleColorClass = isMe
        ? "bg-blue-50 outline-blue-50"
        : "bg-white outline-gray-200";

    return (
        <div
            id={id}
            className={`flex w-full mb-2 px-2 ${alignmentClass} ${className}`}>

            <div className={`flex flex-col min-w-20 max-w-[85%] sm:max-w-md text-wrap outline-1 shadow-sm rounded-2xl p-2 ${bubbleColorClass}`}>

                {!isMe && senderName && (
                    <span className="text-sm font-semibold text-blue-700 mb-1 px-1">
                        {senderName}
                    </span>
                )}

                {message.type === "MEDIA" && <MediaMessage message={message} />}
                {message.type === "TEXT" && <TextMessage message={message} />}
                {message.type === "AUDIO" && <AudioMessage message={message} />}
                {message.type === "FILE" && <FileMessage message={message} />}
            </div>
        </div>
    );
}

function TextMessage({ message }: { message: Messages }) {
    const content = message.content as TextContent;

    return (
        <div className="flex flex-col px-1">
            <span className="text-base text-gray-800 whitespace-pre-wrap break-words">
                {content.text}
            </span>
            <span className="text-xs text-gray-400 self-end mt-1 select-none">
                {extractTime(message.createdAt)}
            </span>
        </div>
    );
}

function MediaMessage({ message }: { message: Messages }) {
    const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
    const content = message.content as unknown as MediaContent;
    const isSingleItem = content.mediaList.length === 1;

    return (
        <div className="flex flex-col">
            <div className={`grid gap-1 mb-1 ${isSingleItem ? 'grid-cols-1' : 'grid-cols-2'}`}>
                {content.mediaList.map((media, index) => {
                    const isVideo = media.mimeType?.startsWith('video/');

                    return (
                        <div
                            key={media.id}
                            onClick={() => setSelectedIndex(index)}
                            className="relative cursor-pointer hover:opacity-90 transition-opacity rounded-xl overflow-hidden outline-1 outline-gray-200/50"
                        >
                            <Image
                                width={50}
                                height={50}
                                alt={media.originalName || "Media attachment"}
                                src={media.thumbnail || '/placeholder-image.png'}
                                unoptimized
                                className="size-48 object-cover"
                            />

                            {isVideo && (
                                <div className="absolute inset-0 flex items-center justify-center bg-black/20 pointer-events-none">
                                    <PlayCircle size={36} className="text-white drop-shadow-md" />
                                </div>
                            )}
                        </div>
                    );
                })}
            </div>

            {content.caption && (
                <span className="text-base text-gray-800 px-1 mt-1 wrap-break-words">
                    {content.caption}
                </span>
            )}
            <span className="text-xs self-end text-gray-400 mt-1 select-none">
                {extractTime(message.createdAt)}
            </span>

            {selectedIndex !== null && (
                <MediaCarouselDialog
                    mediaList={content.mediaList}
                    initialIndex={selectedIndex}
                    onClose={() => setSelectedIndex(null)}
                />
            )}
        </div>
    );
}

function AudioMessage({ message }: { message: Messages }) {
    const content = message.content as unknown as MediaContent;

    return (
        <div className="flex flex-col mt-1">
            <div className="flex flex-col gap-2">
                {content.mediaList.map((media) => (
                    <div key={media.id} className="flex flex-col bg-gray-50 p-2 rounded-xl outline-1 outline-gray-200">
                        <span className="text-xs font-medium text-gray-600 mb-1 truncate px-1">
                            {media.originalName}
                        </span>
                        <audio controls src={media.downloadUrl} className="h-10" />
                    </div>
                ))}
            </div>

            {content.caption && (
                <span className="text-base text-gray-800 px-1 mt-2 break-words">
                    {content.caption}
                </span>
            )}
            <span className="text-xs self-end text-gray-400 mt-1 select-none">
                {extractTime(message.createdAt)}
            </span>
        </div>
    );
}

function FileMessage({ message }: { message: Messages }) {
    const content = message.content as unknown as MediaContent;

    return (
        <div className="flex flex-col mt-1">
            <div className="flex flex-col gap-2 w-full ">
                {content.mediaList.map((media) => (
                    <a
                        key={media.id}
                        href={media.downloadUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        download={media.originalName}
                        className="flex items-center gap-3 p-2 bg-gray-50/80 hover:bg-gray-100 rounded-xl truncate outline-1 outline-gray-200 transition-colors group cursor-pointer"
                    >
                        <div className="p-2 bg-blue-100/50 text-blue-600 rounded-md shrink-0">
                            <FileText size={20} />
                        </div>

                        <div className="flex-1 min-w-0 max-w-20">
                            <p className="text-sm font-medium text-gray-800 truncate">
                                {media.originalName}
                            </p>
                        </div>

                        <div className="text-gray-400 group-hover:text-gray-600 shrink-0 px-1">
                            <Download size={18} />
                        </div>
                    </a>
                ))}
            </div>

            {content.caption && (
                <span className="text-base text-gray-800 px-1 mt-2 wrap-break-words">
                    {content.caption}
                </span>
            )}
            <span className="text-xs self-end text-gray-400 mt-1 select-none">
                {extractTime(message.createdAt)}
            </span>
        </div>
    );
}