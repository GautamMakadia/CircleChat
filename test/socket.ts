import { SocketIOClient } from "@/types/socket";
import { io } from "socket.io-client";

const socket: SocketIOClient = io()

socket.on("connect", () => {
    
})