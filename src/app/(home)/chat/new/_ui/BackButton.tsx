"use client"
import { ArrowLeftFromLineIcon } from "lucide-react";
import { useRouter } from "next/navigation";

export function BackButton() {
    const router = useRouter()

    return <button className="hover:cursor-pointer absolute top-0 left-0  m-5 hover:bg-gray-200 rounded-full p-3 transition-all duration-200 ease-in-out" onClick={() => router.back()} >
        <ArrowLeftFromLineIcon className="size-6 text-gray-800" />
    </button>
}