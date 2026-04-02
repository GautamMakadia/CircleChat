"use client"

import { MeResponse } from "@/types/user"
import { createContext, ReactNode, useContext } from "react"
import useSWR from "swr"

export type IUserContext = MeResponse

export const UserContext = createContext<IUserContext | null>(null)

export function UserProvider({ children }: { children: ReactNode }) {
    const { data, isLoading } = useSWR<MeResponse>("/api/me")

    if (isLoading) {
        return <span className="absolute w-full h-dvh flex flex-col items-center justify-center text-5xl font-semibold text-gray-800">
            Circle Chat Loading...
        </span>
    }

    if (!data) {
        return <div className="absolute w-full h-dvh flex flex-col items-center justify-center text-5xl font-semibold text-red-800">
            Error Loading User Data!
        </div>
    }

    return (

        <UserContext.Provider value={data}>
            {children}
        </UserContext.Provider>
    )
}

export function useMe() {
    const user = useContext(UserContext)

    if (!user) throw Error("call useUser Hook ")

    return user
}