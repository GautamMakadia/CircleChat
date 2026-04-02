import { ArrowLeft, X, ImageIcon, Send } from "lucide-react"
import Image from "next/image"
import { useState } from "react"
import { mutate } from "swr"
import useSWRMutation from "swr/mutation"

async function uploadMediaStatus(url: string, { arg }: { arg: FormData }) {
    const res = await fetch(url, {
        method: 'POST',
        credentials: 'include',
        body: arg
    })
    if (!res.ok) throw new Error("Can't upload Media Status")
    return res.json()
}



export function MediaStatusCreate({ onClose, onBack }: { onClose: () => void, onBack: () => void }) {
    const [file, setFile] = useState<File | null>(null)
    const [preview, setPreview] = useState<string | null>(null)
    const [caption, setCaption] = useState("")
    const [duration, setDuration] = useState(5);

    const { trigger, isMutating } = useSWRMutation("/api/status", uploadMediaStatus)

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const selected = e.target.files?.[0]
        if (selected) {
            setFile(selected)
            setPreview(URL.createObjectURL(selected))
        }
    }

    const handleOnCreate = async () => {
        if (!file) return;
        const formData = new FormData();
        formData.append('file', file);
        formData.append('duration', duration.toString());
        if (caption) formData.append('caption', caption);

        try {
            await trigger(formData);
            mutate('/api/status');
            onClose();
        } catch (error) {
            console.error(error);
            alert("Failed to upload media");
        }
    }

    return (
        <div className="fixed inset-0 z-[60] flex flex-col items-center justify-center bg-black/95 backdrop-blur-md animate-in fade-in duration-200">
            {/* Top Left: Back Button */}
            <button
                onClick={onBack}
                disabled={isMutating}
                className="absolute top-4 left-4 p-2 bg-white/10 text-white rounded-full shadow-md hover:bg-white/20 transition-colors flex items-center gap-2 pr-4 font-medium"
            >
                <ArrowLeft className="stroke-white" size={20} />
                Back
            </button>

            {/* Top Right: Controls */}
            <div className="absolute top-4 right-4 flex items-center gap-4 z-50">
                <select
                    value={duration}
                    onChange={(e) => setDuration(Number(e.target.value))}
                    disabled={isMutating}
                    className="p-2 bg-white/10 text-white rounded-lg shadow-sm text-sm font-medium outline-none cursor-pointer [&>option]:text-black"
                >
                    <option value={5}>5 Seconds</option>
                    <option value={10}>10 Seconds</option>
                    <option value={15}>15 Seconds</option>
                    <option value={30}>30 Seconds</option>
                </select>
                <button onClick={onClose} disabled={isMutating} className="p-2 bg-white/10 rounded-full shadow-md hover:bg-white/20 transition-colors">
                    <X className="stroke-white" size={20} />
                </button>
            </div>

            <div className="w-full max-w-3xl flex flex-col items-center gap-6 p-6 mt-12">
                <div className="w-full h-[60vh] flex items-center justify-center border-2 border-dashed border-gray-600 rounded-3xl overflow-hidden relative bg-gray-900">
                    {!preview ? (
                        <label className="flex flex-col items-center gap-4 cursor-pointer text-gray-400 hover:text-white transition-colors w-full h-full justify-center">
                            <ImageIcon size={64} />
                            <span className="text-xl font-medium">Click to select Image or Video</span>
                            <input type="file" accept="image/*,video/*" className="hidden" onChange={handleFileChange} />
                        </label>
                    ) : (
                        file?.type.startsWith('video/') ? (
                            <video src={preview} controls className="max-w-full max-h-full object-contain" />
                        ) : (
                            <Image src={preview} alt="Status Preview" fill className="object-contain" unoptimized />
                        )
                    )}
                </div>

                {preview && (
                    <div className="w-full flex items-center gap-4 bg-gray-800 p-2 rounded-full pl-6">
                        <input
                            type="text"
                            value={caption}
                            onChange={(e) => setCaption(e.target.value)}
                            placeholder="Add a caption..."
                            disabled={isMutating}
                            className="flex-1 bg-transparent text-white text-lg focus:outline-none placeholder:text-gray-400"
                        />
                        <button
                            onClick={handleOnCreate}
                            disabled={isMutating}
                            className="p-3 bg-blue-600 text-white rounded-full hover:bg-blue-700 disabled:bg-gray-600 transition-colors"
                        >
                            <Send size={24} />
                        </button>
                    </div>
                )}
            </div>
        </div>
    )
}