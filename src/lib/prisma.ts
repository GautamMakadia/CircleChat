import "dotenv/config"

import { PrismaPg } from "@prisma/adapter-pg"
import { PrismaClient } from "../prisma/generated/client"

const connectionString = `${process.env.DATABASE_URL}`


const globalForPrisma = global as unknown as {
    prisma: PrismaClient
}

const adapter = new PrismaPg({
    connectionString: process.env.DATABASE_URL,
})

export const prisma = globalForPrisma.prisma || new PrismaClient({
    adapter, 
})

if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = prisma


export const userRepo = prisma.user
export const chatRepo = prisma.chat
export const participantRepo = prisma.participants
export const messageRepo = prisma.messages
