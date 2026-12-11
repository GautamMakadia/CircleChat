"use client"

import { useSocket } from "@/context/SocketContext"
import { fetcher } from "@/lib/fetcher"
import { Chat } from "@/prisma/generated/client"
import { UserSearchResult } from "@/service/user.service"
import { SocketIOClient } from "@/types/socket"
import { ArrowRight, UserCircleIcon } from "lucide-react"
import Image from "next/image"
import { useRouter } from "next/navigation"
import { useEffect, useRef, useState } from "react"
import useSWR from "swr"
import { useDebounce } from "use-debounce"

export function DirectChat() {
    const [searchTerm, setSearchTerm] = useState('')
    const [searchDebounce] = useDebounce(searchTerm, 500)

    const {
        data: users,
        error,
        isLoading
    } = useSWR<UserSearchResult[]>(searchDebounce ? `/api/user?q=${searchDebounce}` : null, fetcher)


    return <div className="flex flex-col items-center h-full w-xl gap-3">

        <input type="text"
            name="user"
            id="user-search"
            placeholder="Search Users"
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-white outline-gray-400 text-2xl text-neutral-800 py-2 px-5 rounded-full outline hover:outline-2 hover:outline-blue-800 focus:outline-blue-800 focus:outline-2" />

        <div className="w-full flex flex-col flex-1 gap-3 p-3 items-center bg-white rounded-2xl">
            {!searchDebounce &&
                <div className="flex flex-col items-center justify-center h-full">
                    <div className="text-2xl">Start typing to search...</div>
                </div>
            }
            {isLoading &&
                <div className="flex flex-col items-center justify-center h-full">
                    <div className="text-2xl">Searching Users...</div>
                </div>
            }
            {error &&
                <div className="flex flex-col items-center justify-center h-full">
                    <div className='text-2xl'>Error while fetching users</div>
                </div>
            }
            {searchDebounce && users && users.length == 0 &&
                <div className="flex flex-col items-center justify-center h-full">
                    <div className="text-2xl">No User Found!</div>
                </div>
            }
            {
                users && users.map((user) => {
                    return <UserItem
                        key={user.id}
                        user={user}
                    />
                })
            }
        </div>
    </div>
}

function UserItem({
    user
}: {
    user: UserSearchResult,
}) {
    const { push } = useRouter()
    const socket = useSocket()
    const [isLoading, setIsLoading] = useState(false)

    const onNewChat = (chat: Chat) => {
        setIsLoading(false)
        push(`/chat/${chat.id}`)
    }

    useEffect(() => {
        socket?.on("newChat", onNewChat)

        return () => {
            socket?.off("newChat", onNewChat)
        }
    })

    const handleCreate = async () => {
        setIsLoading(true)
        socket?.emit("newDirectChat", user.id)
    }

    return <div
        onClick={() => handleCreate()}
        className="w-full flex flex-row items-center gap-3 rounded-xl p-3 hover:cursor-pointer hover:bg-neutral-50 hover:outline-2 hover:outline-gray-300 "
    >

        {
            user.profile ? (
                <Image width={50} height={50} alt="user profile" src={user.profile} unoptimized className="size-12 rounded-full outline outline-gray-400 text-gray-700 object-cover" />
            ) : <span className="p-3 size-12 text-center bg-blue-100 rounded-full text-4xl font-semibold" >{user.name.at(0)?.toUpperCase()}</span>
        }
        <div className="text-xl text-neutral-800 font-medium">{user.name}</div>
        <div className="ml-auto text-gray-500">
            {isLoading ? <div>Opening...</div> : <ArrowRight />}
        </div>
    </div>
}