import { prisma } from "@/lib/prisma"
import { StatusContent, StatusData, statusSelect } from "@/types/status"
import { getStatus } from "@/prisma/generated/sql"

export const findAllStatus = async (userId: string) => {
    // Note: If getStatus SQL doesn't filter by expiration, 
    // you might need to filter the returned array here or update the raw SQL!
    const status = await prisma.$queryRawTyped(getStatus(userId))
    return status as unknown as StatusData
}

export const createStatus = async (userId: string, newContent: StatusContent[]) => {
    const status = await prisma.status.findUnique({ where: { userId } })

    const now = new Date()

    // Clean up expired statuses from the database array so it doesn't grow infinitely
    const existingContent = (status?.content as unknown as StatusContent[]) || []
    const activeContent = existingContent.filter(
        (item) => new Date(item.expiresAfter) > now
    )

    const data = await prisma.status.upsert({
        select: statusSelect,
        create: {
            userId,
            content: [...newContent]
        },
        update: {
            content: [
                ...activeContent,
                ...newContent
            ]
        },
        where: { userId }
    })

    return data
}

export async function findMyStatus(userId: string) {
    const myRawStatus = await prisma.status.findUnique({
        where: { userId },
        include: {
            user: {
                select: { id: true, name: true, profile: true }
            }
        }
    });

    if (!myRawStatus) return null;

    const now = new Date();
    const content = (myRawStatus.content as unknown as StatusContent[]) || [];

    // Filter out expired items
    const activeContent = content.filter((item) => new Date(item.expiresAfter) > now);

    // If all statuses are expired, return null
    if (activeContent.length === 0) return null;

    return {
        ...myRawStatus,
        name: myRawStatus.user.name,
        profile: myRawStatus.user.profile,
        content: activeContent
    } as unknown as StatusData;
}
