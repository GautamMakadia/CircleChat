import { messageRepo } from "@/lib/prisma";
import { Messages } from "@/prisma/generated/client";
import { MessageMap, MessageResponse, messageSelect } from "@/types/message";



export const createTextMessage = async (
    chatId: string,
    userId: string,
    content: string,
): Promise<MessageResponse> => {
    const message = await messageRepo.create({
        select: messageSelect,
        data: {
            type: "TEXT",
            chatId: chatId,
            senderId: userId,
            content: { text: content },
        },
    });

    return message;
};



export const findMessagesByChatId = async (
    chatId: string,
): Promise<MessageMap[]> => {
    const data = await messageRepo.findMany({
        select: messageSelect,
        where: {
            chatId: chatId,
        },
        orderBy: { createdAt: 'asc' }
    });

    const msgMap: MessageMap[] = [];

    data.forEach((msg, index, list) => {
        const lastGroup = msgMap[msgMap.length - 1]

        if (lastGroup && lastGroup.senderId === msg.sender.id) {
            lastGroup.messages.push(msg)
        } else {
            msgMap.push({
                senderId: msg.senderId,
                senderName: msg.sender.name,
                profile: msg.sender.profile,
                messages: [msg]
            })
        }
    })

    return msgMap;
};
