import { Prisma } from "@/prisma/generated/client"

interface TokenPayloadData {
    id: string
    email: string
    name: string
}

// interface UserResponse {
//     id: string
//     name: string
//     email: string
//     publicKey: string
// } 

export const meSelect = {
    id: true, name: true, email: true, profile: true, publicKey: true
} satisfies Prisma.UserSelect

export type MeResponse = Prisma.UserGetPayload<{ select: typeof meSelect }>