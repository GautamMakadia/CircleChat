import { useSocket } from "@/context/SocketContext";
import { MessageType } from "@/prisma/generated/enums";
import { FileAttachment } from "@/types/message";
import { FileData } from "@/types/socket";
import { Send, X, FilePlusIcon, File, ImageIcon, AudioWaveform, Plus, FileText, Headphones, Film } from "lucide-react";
import Image from "next/image";
import { useParams } from "next/navigation";
import { ChangeEvent, KeyboardEventHandler, RefObject, useEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { AttachmentInput } from "./AttachmentInput";
import { FilePreview } from "./FilePreview";


enum InputMimeTypes {
    audio = 'audio/*',
    media = 'image/*, video/*',
    text = ''
}

export function MessageInput({
    messagesEndRef, // Renamed to plural
}: {
    messagesEndRef: RefObject<HTMLDivElement | null>,
}) {
    const { chatId } = useParams<{ chatId: string }>();

    const textAreaRef = useRef<HTMLTextAreaElement>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);

    const [fileAttachments, setFileAttachments] = useState<FileAttachment[]>([]);
    const [messageType, setMessageType] = useState<MessageType>("TEXT");
    const [fileInputType, setFileInputType] = useState<InputMimeTypes | undefined>()
    
    const [message, setMessage] = useState("");
    const [isSending, setIsSending] = useState(false);

    const socket = useSocket()
    const isMessage = message.trim().length > 0 || fileAttachments.length > 0;

    useEffect(() => {
        const textArea = textAreaRef.current;
        if (textArea) {
            textArea.style.height = "auto";
            textArea.style.height = Math.min(textArea.scrollHeight, 200) + "px";
        }
    }, [message]);

    useEffect(() => {
        return () => { fileAttachments.forEach(f => URL.revokeObjectURL(f.preview)); };
    }, []);


    const removeFile = (indexToRemove: number) => {
        setFileAttachments(prev => {
            const fileToRemove = prev[indexToRemove];
            if (fileToRemove) URL.revokeObjectURL(fileToRemove.preview);

            return prev.filter((_, index) => index !== indexToRemove);
        });
    };

    const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
        if (e.target.files) {
            const newAttachments: FileAttachment[] = Array.from(e.target.files).map(file => {
                return { id: crypto.randomUUID(), file, preview: URL.createObjectURL(file), type: messageType };
            });

            setFileAttachments(prev => [...prev, ...newAttachments]);
        }
        // Reset input so the same files can be selected again if needed
        if (e.target) {
            e.target.value = "";
        }
    };

    const sendMessage = async () => {
        if (!socket || isSending) return;
        setIsSending(true);

        try {
            if (fileAttachments.length > 0 && messageType) {
                const filePromises: Promise<FileData>[] = fileAttachments.map(async ({ file }) => {
                    return {
                        buffer: await file.arrayBuffer(),
                        fileName: file.name,
                        mimeType: file.type,
                        ext: file.name.split(".").pop()!,
                        size: file.size.toString(),
                    };
                });

                const processedFiles = await Promise.all(filePromises);

                socket.emit("sendMediaMessage", chatId, messageType, {
                    files: processedFiles,
                    caption: message.trim()
                });

                fileAttachments.forEach(f => URL.revokeObjectURL(f.preview));
                setMessage("");
                setFileAttachments([]);
            } else if (message.trim()) {
                socket.emit("sendTextMessage", chatId, message.trim());
                setMessage("");
            }

            messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
        } finally {
            setIsSending(false); // Unlock the input whether it succeeds or fails
        }
    };


    const onTypeChange = (type: MessageType) => {
        switch (type) {
            case 'MEDIA':
                setFileInputType(InputMimeTypes.media);
                setMessageType(type);
                break;

            case "TEXT":
                setFileInputType(undefined);
                setMessageType(type)
                break;

            case "FILE":
                setFileInputType(undefined);
                setMessageType(type)
                break;

            case "AUDIO":
                setFileInputType(InputMimeTypes.audio);
                setMessageType(type)
                break;

            default:
                setMessageType("TEXT")
                setFileInputType(undefined);
                break;
        }
    }

    const handleKeyDown: KeyboardEventHandler<HTMLTextAreaElement> = (e) => {
        if (e.key === "Enter" && !e.shiftKey) {
            e.preventDefault();
            sendMessage();
        }
    };

    return (
        <div id="send-message-container" className="flex flex-col gap-1 mb-3 mx-1 justify-end bg-white rounded-3xl shadow-md  outline outline-gray-300 transition-all duration-1000 ease-in-out">

            <FilePreview
                fileInputRef={fileInputRef}
                onRemoveFile={removeFile}
                fileAttachments={fileAttachments} />


            <div className=" relative flex flex-row gap-2 items-center justify-center bg-white rounded-3xl shadow-lg outline outline-gray-300 p-2">

                <AttachmentInput
                    attachments={fileAttachments}
                    fileInputRef={fileInputRef}
                    accept={fileInputType?.toString()}
                    onFileChange={handleFileChange}
                    onTypeChange={onTypeChange} />

                <textarea
                    rows={1}
                    value={message}
                    disabled={isSending}
                    ref={textAreaRef}
                    placeholder="Send Message"
                    onKeyDown={handleKeyDown}
                    onChange={(e) => setMessage(e.target.value)}
                    className="flex-1 bg-transparent resize-none outline-none overflow-auto text-2xl placeholder-gray-400 py-2"
                    style={{
                        maxHeight: "200px",
                        scrollbarWidth: "thin",
                        scrollbarColor: "#d1d5db transparent",
                    }} />


                <button
                    disabled={!isMessage}
                    onClick={sendMessage}
                    className={`flex items-center justify-center size-12 rounded-2 transition-all rounded-2xl duration-200 ${isMessage ? "bg-blue-900 hover:bg-blue-800  text-white" : "bg-gray-100 text-gray-400 cursor-not-allowed"}`}>
                    <Send className="size-6" />
                </button>
            </div>

        </div>

    );
}



