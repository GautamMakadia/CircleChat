import { MediaResponse } from "@/types/message";
import { ChevronLeft, ChevronRight, Download, X } from "lucide-react";
import Image from "next/image";
import { useEffect, useState } from "react";

export default function MediaCarouselDialog({
    initialIndex,
    mediaList,
    onClose
}: {
    mediaList: MediaResponse[],
    initialIndex: number,
    onClose: () => void
}) {

    const [currentIndex, setCurrentIndex] = useState(initialIndex)
    const currentMedia = mediaList[currentIndex];
    const isVideo = currentMedia.mimeType.startsWith('video/');

    const handlePrev = () => {
        if (currentIndex > 0) {
            setCurrentIndex(prev => prev - 1)
        }
    }

    const handleNext = () => {
        if (currentIndex < mediaList.length - 1) {
            setCurrentIndex(prev => prev + 1)
        }
    }

    useEffect(() => {
        const handleKeyPres = (e: KeyboardEvent) => {
            if (e.key === "ArrowLeft") handlePrev();
            if (e.key === "ArrowRight") handleNext();
            if (e.key === "Escape") onClose()
        }

        window.addEventListener('keydown', handleKeyPres)

        return () => {
            window.removeEventListener('keydown', handleKeyPres)
        }
    }, [currentIndex, mediaList.length, onClose])

    return (

        <div className="fixed inset-0 z-9999 flex items-center justify-center bg-black/95 backdrop-blur-sm">
            {/* Background click closes the modal */}
            <div className="absolute inset-0 cursor-pointer" onClick={onClose} />

            {/* Top Right Controls (Download & Close) */}
            <div className="absolute top-4 right-4 z-50 flex items-center gap-3">
                {/* Download Button */}
                <a
                    href={currentMedia.downloadUrl}
                    download={currentMedia.originalName}
                    onClick={(e) => e.stopPropagation()} // Prevent triggering background click
                    className="text-white hover:text-gray-300 p-2 bg-black/50 hover:bg-black/70 rounded-full transition-all"
                    title="Download Media"
                    target="_blank"
                    rel="noopener noreferrer"
                >
                    <Download size={28} />
                </a>

                {/* Close Button */}
                <button
                    onClick={onClose}
                    className="text-white hover:text-gray-300 p-2 bg-black/50 hover:bg-black/70 rounded-full transition-all"
                    title="Close"
                >
                    <X size={28} />
                </button>
            </div>

            {/* Left Arrow */}
            {currentIndex > 0 && (
                <button
                    onClick={(e) => { e.stopPropagation(); handlePrev(); }}
                    className="absolute left-4 z-50 text-white hover:text-gray-300 p-2 bg-black/50 hover:bg-black/70 rounded-full transition-all"
                >
                    <ChevronLeft size={36} />
                </button>
            )}


            {/* Media Container */}
            <div
                className="relative z-10 max-w-5xl w-full max-h-screen flex items-center justify-center p-12"
                onClick={(e) => e.stopPropagation()} 
            >
                {isVideo ? (
                    <video
                        key={currentMedia.id} // Forces re-render when switching videos
                        src={currentMedia.downloadUrl}
                        controls
                        autoPlay
                        className="max-w-full max-h-[85vh] rounded-lg shadow-2xl bg-black"
                    />
                ) : (
                    <Image
                        key={currentMedia.id}
                        src={currentMedia.downloadUrl}
                        alt={currentMedia.originalName}
                        width={1200}
                        height={1200}
                        className="max-w-full max-h-[85vh] w-auto h-auto object-contain rounded-lg shadow-2xl"
                        unoptimized
                    />
                )}
            </div>

            {/* Right Arrow */}
            {currentIndex < mediaList.length - 1 && (
                <button
                    onClick={(e) => { e.stopPropagation(); handleNext(); }}
                    className="absolute right-4 z-50 text-white hover:text-gray-300 p-2 bg-black/50 hover:bg-black/70 rounded-full transition-all"
                >
                    <ChevronRight size={36} />
                </button>
            )}
        </div>
    )
}