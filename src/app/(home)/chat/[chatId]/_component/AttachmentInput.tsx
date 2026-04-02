import { MessageType } from "@/prisma/generated/enums"
import { FileAttachment } from "@/types/message"
import { FilePlusIcon, ImageIcon, AudioWaveform, File } from "lucide-react"
import { ChangeEvent, RefObject, useEffect, useRef, useState } from "react"
import { flushSync } from "react-dom"

export function AttachmentInput({
    accept,
    fileInputRef,
    attachments,
    onTypeChange,
    onFileChange
}: {
    accept: string | undefined,
    fileInputRef: RefObject<HTMLInputElement | null>
    attachments: FileAttachment[]
    onTypeChange: (type: MessageType) => void
    onFileChange: (e: ChangeEvent<HTMLInputElement>) => void
}) {

    const [isOpen, setIsOpen] = useState(false)
    const dropDownRef = useRef<HTMLDivElement>(null)

    const isEnable = attachments.length == 0

    const toggleDropDown = () => setIsOpen(prev => !prev)

    const onOptionClick = (type: MessageType) => {
        if (fileInputRef.current) {
            flushSync(() => onTypeChange(type))

            fileInputRef.current?.click()
            setIsOpen(false)
        }
    }



    useEffect(() => {
        const handleClickOutside = (event: Event) => {
            if (isOpen && !dropDownRef.current?.contains(event.target as Node)) setIsOpen(false)
        }

        if (isOpen) document.addEventListener('mousedown', handleClickOutside)

        return () => {
            document.removeEventListener('mousedown', handleClickOutside)
        }
    }, [isOpen])

    return <div ref={dropDownRef} className="">

        <input
            type="file"
            multiple
            hidden
            ref={fileInputRef}
            className="hidden"
            onChange={onFileChange}
            accept={accept} />

        <button
            disabled={!isEnable}
            onClick={toggleDropDown}
            className={`flex items-center justify-center p-2 rounded-full transition-colors duration-200  ${isEnable ? 'text-gray-600 hover:bg-gray-100 hover:text-gray-800 cursor-pointer' : ' text-gray-800 cursor-not-allowed'}`}>
            <FilePlusIcon className="size-6 " />
        </button>
        {
            isOpen &&
            <ul className="absolute mb-1 list-none bottom-full left-0 p-1 bg-background outline outline-gray-300 rounded-2xl shadow-md *:cursor-pointer ">
                <li onClick={() => onOptionClick('FILE')} className="flex flex-row items-center gap-1 text-gray-800 p-2 bg-background rounded-xl hover:bg-blue-100/20 hover:text-blue-800 hover:outline hover:outline-gray-300">
                    <File className="size-6" />
                    <span>File</span>
                </li>
                <li onClick={() => onOptionClick('MEDIA')} className="flex flex-row items-center gap-1 text-gray-800 p-2 bg-background rounded-xl hover:bg-blue-100/20 hover:text-blue-800 hover:outline hover:outline-gray-300">
                    <ImageIcon className="size-6" />
                    <span>Image/Video</span>
                </li>
                <li onClick={() => onOptionClick('AUDIO')} className="flex flex-row items-center gap-1 text-gray-800 p-2 bg-background rounded-xl hover:bg-blue-100/20 hover:text-blue-800 hover:outline hover:outline-gray-300">
                    <AudioWaveform className="size-6" />
                    <span>Audio</span>
                </li>
            </ul>
        }
    </div>
}