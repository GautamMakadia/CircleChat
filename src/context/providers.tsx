"use client"

import { ReactNode } from "react";
import { UserProvider } from "./UserContext";
import { SocketProvider } from "./SocketContext";

export function Providers({ children }: { children: ReactNode }) {
    return (
        <UserProvider>
            <SocketProvider>
                {children}
            </SocketProvider>
        </UserProvider>
    )
}