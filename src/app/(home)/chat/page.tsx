"use client"
import { useMe } from "@/context/UserContext";
import { fetcher } from "@/lib/fetcher";
import { Dot } from "lucide-react";
import Image from "next/image";
import useSWR from "swr";

export default function ChatPlaceHolder() {

    const user = useMe()

    return (
        <div className="flex flex-col items-center justify-center gap-2 h-full">
            <span className="text-4xl font-semibold text-gray-800 mb-5">Welcome To Circle Chat</span>
            <Image width={100} height={100} alt={"User Profile"} src={user.profile ?? ''} unoptimized className=" size-48 rounded-full object-cover" />

            <div className="flex flex-col items-center text-2xl text-gray-800">
                <span id="user-name" className="text-gray-600">{user.name}</span>
                <span id="user-email" className="text-gray-600">{user.email}</span>
            </div>

        </div>
    );
}
