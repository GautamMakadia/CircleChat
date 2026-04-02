import { chatRepo, prisma } from "@/lib/prisma"
import { Chat } from "@/prisma/generated/client"
import { ChatGetPayload, ChatSelect, ParticipantsCreateManyChatInput } from "@/prisma/generated/models"
import { checkDirectChatExist, findChatByIdAndUser, getChatsByUser } from "@/prisma/generated/sql"
import { ChatData, ChatResult, CreateGroupData } from "@/types/chat"
import { profile } from "console"

export const findAllChatByUserId = async (userId: string) => {
    const chats = await prisma.$queryRawTyped(getChatsByUser(userId))

    return chats as Chat[]
}



export const getChatByIdAndUser = async (chatId: string, userId: string) => {
    const chat: ChatResult = (await prisma.$queryRawTyped(findChatByIdAndUser(userId, chatId)))[0]
    
    console.log({ msg: "from getChatByIdAndUser", chat: chat })
    const participants = await prisma.participants.findMany({
        select: {
            user: {
                select: {id: true, name: true, profile: true}
            },
            isAdmin: true
        },
        where: {
            chatId: chatId,
        }
    })

    const members = participants.map((p)=>{
        return {
            id: p.user.id,
            name: p.user.name,
            profile: p.user.profile,
            isAdmin: p.isAdmin
        }
    })

    const result:ChatData = {
        ...chat,
        members
    }

    return result
}

export const findChatById = async (id: string) => {
    const chat = await chatRepo.findUnique({ where: { id: id } })
    return chat
}

export const selectChatAllDetails = {
    id: true,
    description: true,
    name: true,
    participants: {
        select: {
            id: true,
            isAdmin: true,
            user: { select: { id: true, name: true } }
        },
    },
    profile: true,
    isGroup: true,
    createdAt: true,
    updatedAt: true,
    _count: true,
} satisfies ChatSelect;

type ChatAllDetails = ChatGetPayload<{ select: typeof selectChatAllDetails }>

export const findChatByIdWithDetails = async (id: string): Promise<ChatAllDetails | null> => {
    const chat = await chatRepo.findUnique({
        select: selectChatAllDetails,
        where: { id: id }
    })

    return chat
}

export const checkDirectChatExistOrNot = async (me: string, them: string) => {
    const chat = await prisma.$queryRawTyped(checkDirectChatExist(me, them))

    return chat.at(0)
}

export const selectOnCreateChat = {
    id: true,
    description: true,
    name: true,
    profile: true,
    isGroup: true,
    createdAt: true,
    updatedAt: true,
} satisfies ChatSelect;

export const createDirectChat = async (myId: string, participantId: string) => {

    const newRoom = await chatRepo.create({
        select: selectOnCreateChat,
        data: {
            isGroup: false,
            participants: {
                createMany: {
                    data: [{ userId: myId }, { userId: participantId }]
                }
            }
        }
    })

    return newRoom
}



export async function createGroupChat(data: CreateGroupData) {
    const newChat = await prisma.chat.create({
        data: {
            isGroup: true,
            name: data.name,
            description: data.description,
            profile: data.profile,
            // Adjust "participants" based on your actual Prisma schema relation name
            participants: {
                create: data.members.map((member) => ({
                    userId: member.id,
                    isAdmin: member.isAdmin,
                })),
            },
        },
    })

    return newChat
}