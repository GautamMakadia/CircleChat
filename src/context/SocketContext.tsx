"use client"

import { SocketIOClient } from "@/types/socket";
import { createContext, ReactNode, useContext, useEffect, useState } from "react";
import { io } from "socket.io-client";
import { useMe } from "./UserContext";

export const SocketContext = createContext<SocketIOClient | null>(null)

export function SocketProvider({ children }: { children: ReactNode }) {

    const socket: SocketIOClient = io({ withCredentials: true })
    const me = useMe()


    useEffect(() => {
        socket.connect()
        socket.emit("joinUser", me.id)

        return () => {
            socket.emit("leaveUser", me.id)
            socket.disconnect()
        };
    }, []);

    if (!socket) {
        return <div className="w-full h-dvh flex flex-col items-center justify-center text-5xl font-semibold text-red-800">
            Error While Connecting To Message Service
        </div>
    }


    return (
        <SocketContext.Provider value={socket}>
            {children}
        </SocketContext.Provider>
    )
}

export function useSocket(): SocketIOClient | null {
    const socket = useContext(SocketContext)

    return socket
}