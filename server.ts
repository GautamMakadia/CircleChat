import * as messageService from "@/service/messages.service";
import * as chatService from "@/service/chat.service"
import * as cookie from "cookie";
import next from "next";
import { createServer } from "node:http";
import { Server } from "socket.io";
import { verifyToken } from "./src/lib/auth";
import {
    ClientToServer,
    InterServer,
    ServerToClient,
    SocketData,
} from "./src/types/socket";
import { prisma } from "@/lib/prisma";
import path from "node:path";
import { access, mkdir, writeFile } from "node:fs/promises";
import { generateThumbnail } from "@/lib/message";
import { MediaContent, MediaResponse, mediaSelect, messageSelect } from "@/types/message";
import { saveMediaFile, saveMediaFileData } from "@/lib/file";

const dev = process.env.NODE_ENV !== "production";
const port = parseInt(process.env.PORT || "3000", 10);
const app = next({ dev, hostname: "localhost", port: 3000 });
const handler = app.getRequestHandler();


app.prepare().then(() => {
    console.log("creating server")
    const httpServer = createServer((req, res) => handler(req, res));

    const io = new Server<
        ClientToServer,
        ServerToClient,
        InterServer,
        SocketData
    >(httpServer, {
        cors: { origin: true, credentials: true },
        cookie: true,
        maxHttpBufferSize: 1e8
    });

    io.use((socket, next) => {
        console.log("socket io middleware")
        try {
            const cookieString = socket.handshake.headers.cookie;


            if (!cookieString) {
                return next(new Error("No cookies"));
            }

            const cookies = cookie.parseCookie(cookieString);

            console.log(cookies)
            const session = cookies["session"];

            console.log(session)

            if (!session) {
                return next(new Error("No Session Found"));
            }

            console.log("verifiying token")
            const payload = verifyToken(session);

            socket.data.userId = payload.id;
            return next()
        } catch (error) {
            if (error instanceof Error) {
                console.log(error)
                return next(error);
            }
        }
    });

    io.on("connection", (socket) => {
        const userId = socket.data.userId;

        socket.on("joinChat", (chatId) => {
            socket.join(chatId);
            logFromSocket("joinChat", { chatId })
        });

        socket.on("joinUser", (userId) => {
            socket.join(userId)
            logFromSocket("joinUser", { userId })
        })

        socket.on("sendTextMessage", async (chatId, message) => {
            const data = await messageService.createTextMessage(
                chatId,
                userId,
                message,
            );

            io.to(chatId).emit("newMessage", data);
            logFromSocket("sendTextMessage", data)
        });

        socket.on("newDirectChat", async (themId) => {
            const chat = await chatService.checkDirectChatExistOrNot(userId, themId)

            if (chat) {
                const data = await chatService.findChatById(chat.id)

                io.to([userId, themId]).emit("newChat", data!)

                return data!
            }

            console.log({
                userId,
                themId
            })
            const newChat = await chatService.createDirectChat(userId, themId)

            io.to([userId, themId]).emit("newChat", newChat)
            logFromSocket("newDirectChat", { newChat, to: [userId, themId] })
            return newChat
        })

        socket.on("newGroupChat", async ({ name, description, members, profile }) => {
            try {
                // 1. Ensure the creator is included in the members list as an Admin
                // We filter out the creator if they accidentally got passed from the client
                const otherMembers = members.filter((m: { id: string }) => m.id !== userId);

                const allMembers = [
                    ...otherMembers,
                    { id: userId, isAdmin: true } // Creator is always an admin
                ];

                // 2. Create the group chat in the database
                const newGroup = await chatService.createGroupChat({
                    name,
                    description,
                    creatorId: userId,
                    members: allMembers,
                    profile: profile ? await saveMediaFileData(profile) : null
                });

                const memberIds = allMembers.map((m) => m.id);

                io.to(memberIds).emit("newChat", newGroup);

                logFromSocket("newGroupChat", { newGroup, to: memberIds });

            } catch (error) {
                console.error("Error creating group chat:", error);
                // Optional: Emit an error back exclusively to the creator
                socket.emit("error", { message: "Failed to create group chat" });
            }
        });

        socket.on("sendMediaMessage", async (chatId, type, { files, caption }) => {
            logFromSocket("sendMediaMessage", { chatId, userId, files, caption })
            try {
                // 1. Ensure the ./data folder exists
                const uploadDir = path.join(process.cwd(), 'data');

                try {
                    await access(uploadDir);
                } catch {
                    await mkdir(uploadDir, { recursive: true });
                }

                const mediaList: MediaResponse[] = []

                for (const file of files) {

                    const { buffer, fileName, mimeType, size } = file;

                    const media = await prisma.media.create({
                        select: mediaSelect,
                        data: {
                            originalName: fileName,
                            mimeType,
                            ext: file.ext,
                            size,
                        }
                    })
                    const filePath = path.join(uploadDir, `${media.id}`);

                    await writeFile(filePath, Buffer.from(buffer as ArrayBuffer));

                    console.log(media)
                    mediaList.push({
                        ...media,
                        thumbnail: await generateThumbnail(media.id, Buffer.from(buffer as ArrayBuffer), mimeType),
                        downloadUrl: `/api/files/${media.id}`
                    })
                }

                const content: MediaContent = {
                    mediaList: mediaList,
                    caption: caption ? caption : null
                }

                const message = await prisma.messages.create({
                    select: messageSelect,
                    data: {
                        chatId: chatId,
                        senderId: userId,
                        type,
                        content: content
                    }
                })

                // 5. Emit to everyone in the chat (including sender)
                io.to(chatId).emit("newMessage", message)
                logFromSocket("newMessage", message)
            } catch (error) {
                console.error("Error handling file upload:", error);
                // Optional: emit an error back to the sender
                socket.emit("error", { message: "File upload failed" });
            }
        });

        socket.on("leaveChat", (chatId) => {
            socket.leave(chatId)
        })
    });

    httpServer.listen(port, () => {
        console.log(
            `> Server listening at http://localhost:${port} as ${dev ? "development" : process.env.NODE_ENV
            }`,
        );
    });
});


function logFromSocket(event: string, data?: object) {
    console.log({
        from: "server",
        event: event,
        data: data
    })
}