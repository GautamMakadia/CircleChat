import { Messages, MessageType, Prisma } from "@/prisma/generated/client";

export const messageSelect = {
    chatId: true,
    id: true,
    content: true,
    createdAt: true,
    senderId: true,
    sender: {
        select: { id: true, name: true, profile: true }
    },
    type: true
} satisfies Prisma.MessagesSelect;

export type MessageResponse = Prisma.MessagesGetPayload<{ select: typeof messageSelect }>

export type MessageMap = {
    senderId: string
    senderName: string
    profile: string | null
    messages: Messages[]
}

export type TextContent = {
    text: string
}

export type MediaContent = {
    mediaList: MediaResponse[]
    caption: string | null
}

export type Content = {
    url: string
    mimeType: string
}

export type FileAttachment = {
    id: string
    file: File;
    preview: string;
    type: MessageType;
};

export const mediaSelect = {
    id: true, originalName: true, size: true, mimeType: true, createdAt: true, updatedAt: true
} satisfies Prisma.MediaSelect;

export type MediaResponse = Prisma.MediaGetPayload<{ select: typeof mediaSelect }> & {
    downloadUrl: string,
    thumbnail: string | null
}