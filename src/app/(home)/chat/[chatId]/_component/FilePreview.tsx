import { FileAttachment } from "@/types/message"
import { Plus, ImageIcon, Film, Headphones, AudioWaveform, FileText, X } from "lucide-react"
import Image from "next/image"
import { RefObject } from "react"

export function FilePreview({
    fileInputRef,
    fileAttachments,
    onRemoveFile
}: {
    fileInputRef: RefObject<HTMLInputElement | null>
    fileAttachments: FileAttachment[],
    onRemoveFile: (indexToRemove: number) => void
}) {

    const addMore = () => {
        fileInputRef.current?.click()
    }

    return <div
        className={`${fileAttachments.length > 0 ? 'flex p-2 flex-row gap-1 h-auto' : 'hidden max-h-0'}  rounded-3xl bg-white overflow-x-auto `}>
        <div onClick={addMore} className="flex flex-col items-center justify-center gap-1 cursor-pointer hover:bg-blue-50 shrink-0 w-20 h-20 rounded-2xl border text-gray-800 border-gray-200 bg-gray-50">
            <Plus />
            <span>Add</span>
        </div>
        {
            fileAttachments.map((attachment, index) => (
                <FilePreviewItem
                    key={attachment.id}
                    attachment={attachment}
                    onRemove={() => onRemoveFile(index)} />
            ))
        }
    </div>
}

function FilePreviewItem({
    attachment, onRemove
}: {
    attachment: FileAttachment;
    onRemove: () => void
}) {
    const { file, preview, type } = attachment;

    let PreviewContent = null;
    let TypeIcon = null;

    if (type === "MEDIA" && file.type.startsWith('image/')) {
        TypeIcon = <ImageIcon className="size-3 text-white" />;
        PreviewContent = (
            <Image
                src={preview}
                alt="preview"
                width={80}
                height={80}
                className="w-full h-full object-cover"
                unoptimized
            />
        );
    } else if (type === "MEDIA" && file.type.startsWith('video/')) {
        TypeIcon = <Film className="size-3 text-white" />;
        PreviewContent = (
            <video src={preview} className="w-full h-full object-cover pointer-events-none" />
        );
    } else if (type === "AUDIO") {
        TypeIcon = <Headphones className="size-3 text-white" />;
        PreviewContent = (
            <div className="flex flex-col items-center justify-center w-full h-full p-1 text-blue-600 bg-blue-50">
                <AudioWaveform className="size-6 mb-1 shrink-0" />
                <span className="text-[9px] leading-tight truncate w-full text-center px-1 font-medium text-blue-800">
                    {file.name}
                </span>
            </div>
        );
    } else {
        // Fallback for FILE or any unrecognized type
        TypeIcon = <FileText className="size-3 text-white" />;
        PreviewContent = (
            <div className="flex flex-col items-center justify-center w-full h-full p-1 text-gray-600 bg-gray-100">
                <FileText className="size-6 mb-1 shrink-0" />
                <span className="text-[9px] leading-tight truncate w-full text-center px-1 font-medium text-gray-800">
                    {file.name}
                </span>
            </div>
        );
    }

    return (
        <div className="relative group shrink-0 w-20 h-20 rounded-2xl border border-gray-200 bg-gray-50 overflow-hidden flex items-center justify-center">
            {/* Remove Button */}
            <button
                onClick={onRemove}
                className="absolute top-1 right-1 z-20 bg-black/60 hover:bg-black/80 text-white rounded-full p-1 transition-opacity ease-in cursor-pointer opacity-0 group-hover:opacity-100">
                <X className="size-3" />
            </button>

            {/* Type Indicator Badge */}
            <div className="absolute bottom-1 left-1 z-10 bg-black/50 rounded-md p-1 backdrop-blur-sm shadow-sm pointer-events-none">
                {TypeIcon}
            </div>

            {/* Main Preview Content */}
            {PreviewContent}
        </div>
    );
}