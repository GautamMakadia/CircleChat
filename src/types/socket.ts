import { Socket as ServerSocket } from "socket.io";
import { Socket as ClientSocket } from "socket.io-client"
import type { MessageResponse } from "./message";
import { MessageType } from "@/prisma/generated/enums";
import { Chat } from "@/prisma/generated/client";
import { CreateGroupData } from "./chat";

export interface SocketData {
    userId: string;
}

export interface FileData {
    buffer: ArrayBuffer,
    fileName: string,
    ext: string,
    mimeType: string,
    size: string,
}

export interface ClientToServer {
    joinChat: (chatId: string) => void;
    joinUser: (userId: string) => void;
    sendTextMessage: (chatId: string, message: string) => Promise<void>;
    sendMediaMessage: (chatId: string, type: MessageType, { files, caption }: { files: FileData[], caption: string | null }) => void
    
    newDirectChat: (themId: string) => void;
    newGroupChat: (groupData: { name: string, description: string, members: { id: string; isAdmin: boolean }[], profile: FileData|null }) => void
    
    leaveChat: (chatId: string) => void
    leaveUser: (userId: string) => void
}

export interface ServerToClient {
    newMessage: (data: MessageResponse) => void;
    newChat: (chat: Chat) => void
    error: ({ message }: { message: string }) => void;
}

export interface InterServer {
    ping: () => void;
}

export type SocketIOServer = ServerSocket<ClientToServer, ServerToClient, InterServer, SocketData>
export type SocketIOClient = ClientSocket<ServerToClient, ClientToServer>