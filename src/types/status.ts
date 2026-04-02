import { Prisma } from "@/prisma/generated/client";
import { StatusGetPayload } from "@/prisma/generated/models";
import { getStatus } from "@/prisma/generated/sql";

export const statusSelect = {
    id: true,
    userId: true,
    user: true,
    content: true
} satisfies Prisma.StatusSelect

export type StatusRes = getStatus.Result

export type StatusData = {
    id: string;
    userId: string;
    content: StatusContent[];
    name: string;
    profile: string | null;
}

export type StatusContent = {
    id: string
    type: 'text' | 'image' | 'video'
    src: string
    duration: number
    createdAt: string
    expiresAfter: string
}

export type Duration = {
    num: number
    unit: 's' | 'm' | 'h' | 'd'
}

export type CreateStatusContent = {
    type: 'text'
    src: string
} | {
    type: 'media',
    
}

