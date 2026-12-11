import { ArrowLeft, X, Send } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState, useRef, useEffect } from "react";
import { mutate } from "swr";
import useSWRMutation from "swr/mutation";

async function uploadTextStatus(url: string, { arg }: { arg: { text: string, duration: number } }) {
    const res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ type: 'text', text: arg.text, duration: arg.duration })
    })
    if (!res.ok) throw new Error("Can't upload Text Status")
    return res.json()
}

export function TextStatusCreate({ onClose, onBack }: { onClose: () => void, onBack: () => void }) {
    const [text, setText] = useState("")
    const [duration, setDuration] = useState(5);
    const textAreaRef = useRef<HTMLTextAreaElement>(null)
    const { trigger, isMutating } = useSWRMutation("/api/status", uploadTextStatus)
    const router = useRouter()

    useEffect(() => {
        if (textAreaRef.current) {
            textAreaRef.current.style.height = "auto"
            textAreaRef.current.style.height = `${textAreaRef.current.scrollHeight}px`
        }
    }, [text])

    const handleOnCreate = async () => {
        if (!text.trim()) return;
        try {
            await trigger({ text, duration })
            mutate('/api/status')
            onClose()
            router.refresh()
        } catch (error) {
            console.error(error)
            alert("Failed to post status")
        }
    }

    return (
        <div className="fixed inset-0 z-[60] flex flex-col items-center justify-center bg-gray-100/95 backdrop-blur-md animate-in fade-in duration-200">
            {/* Top Left: Back Button */}
            <button
                onClick={onBack}
                disabled={isMutating}
                className="absolute top-4 left-4 p-2 bg-white rounded-full shadow-md hover:bg-gray-100 transition-colors flex items-center gap-2 pr-4 font-medium text-gray-700"
            >
                <ArrowLeft className="stroke-gray-800" size={20} />
                Back
            </button>

            {/* Top Right: Controls */}
            <div className="absolute top-4 right-4 flex items-center gap-4">
                <select
                    value={duration}
                    onChange={(e) => setDuration(Number(e.target.value))}
                    disabled={isMutating}
                    className="p-2 bg-white rounded-lg shadow-sm text-sm font-medium outline-none cursor-pointer"
                >
                    <option value={5}>5 Seconds</option>
                    <option value={10}>10 Seconds</option>
                    <option value={30}>30 Seconds</option>
                </select>
                <button onClick={onClose} disabled={isMutating} className="p-2 bg-white rounded-full shadow-md hover:bg-gray-100 transition-colors">
                    <X className="stroke-gray-800" size={20} />
                </button>
            </div>

            <div className="w-full max-w-2xl px-8 flex flex-col items-center gap-6">
                <textarea
                    ref={textAreaRef}
                    value={text}
                    onChange={(e) => setText(e.target.value)}
                    disabled={isMutating}
                    placeholder="Type your status..."
                    autoFocus
                    className="w-full text-center resize-none bg-transparent text-4xl sm:text-5xl lg:text-6xl text-gray-800 focus:outline-none placeholder:text-gray-400 font-semibold overflow-hidden"
                />

                <button
                    onClick={handleOnCreate}
                    disabled={isMutating || !text.trim()}
                    className="p-4 bg-blue-600 text-white rounded-full hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors shadow-lg mt-8"
                >
                    <Send size={32} />
                </button>
            </div>
        </div>
    )
}