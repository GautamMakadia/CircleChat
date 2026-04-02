import { Prisma } from "@/prisma/generated/client";
import { ParticipantsGetPayload } from "@/prisma/generated/models";
import { findChatByIdAndUser } from "@/prisma/generated/sql";

export type CreateDirectChat = {
    themId: string
}

export interface CreateGroupData {
    name: string;
    description: string | null;
    creatorId: string;
    profile: string | null;
    members: { id: string; isAdmin: boolean }[];
}

export type ChatResult = findChatByIdAndUser.Result

export type ChatMember = {
    id: string;
    name: string;
    profile: string | null;
    isAdmin: boolean;
}

export type ChatData = ChatResult & { members: ChatMember[] }

