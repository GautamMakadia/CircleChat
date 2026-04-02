"use client"

import { StatusContent, StatusData } from "@/types/status";
import { X, UserCircle2 } from "lucide-react";
import Image from "next/image";
import { useEffect, useState } from "react";
import { flushSync } from "react-dom";

export function StatusViewerDialog({
    status,
    onClose
}: {
    status: StatusData;
    onClose: () => void;
}) {
    const [currentIndex, setCurrentIndex] = useState(0);
    const [progress, setProgress] = useState(0);
    const [isLoaded, setIsLoaded] = useState(false); // <-- Track media loading state

    const contentList = status.content as unknown as StatusContent[];
    const currentItem = contentList[currentIndex];

    const handleNext = () => {
        if (currentIndex < contentList.length - 1) {
            setCurrentIndex((prev) => prev + 1);
        } else {
            onClose(); // Close dialog when all statuses are viewed
        }
    };

    const handlePrev = () => {
        if (currentIndex > 0) {
            setCurrentIndex((prev) => prev - 1);
        } else {
            setProgress(0); // Reset current if tapping back on the first item
        }
    };

    const resetProgres = () => setProgress(0)

    // 1. Reset loading state and progress when the index changes
    useEffect(() => {
        flushSync(() => {
            resetProgres()
            if (currentItem.type === "text") {
                setIsLoaded(true); // Text loads instantly
            } else {
                setIsLoaded(false); // Wait for media to download
            }
        })
    }, [currentIndex, currentItem]);

    // 2. Auto-advance and Progress Bar logic (Only runs when loaded)
    useEffect(() => {
        if (!isLoaded) return; // Do not start timer if media is still buffering/downloading

        const durationMs = (currentItem.duration || 5) * 1000;
        const startTime = Date.now();

        const interval = setInterval(() => {
            const elapsed = Date.now() - startTime;
            const percentage = (elapsed / durationMs) * 100;

            if (percentage >= 100) {
                clearInterval(interval);
                handleNext();
            } else {
                setProgress(percentage);
            }
        }, 30); // Update frequently for smooth progress bar

        return () => clearInterval(interval);
    }, [currentIndex, currentItem, isLoaded]); // <-- Depend on isLoaded


    return (
        <div className="fixed inset-0 z-9999 bg-black flex items-center justify-center">
            {/* Tap Zones for Navigation */}
            <div className="absolute inset-y-0 left-0 w-1/3 z-20 cursor-pointer" onClick={handlePrev} />
            <div className="absolute inset-y-0 right-0 w-2/3 z-20 cursor-pointer" onClick={handleNext} />

            {/* Top Bar (Progress & User Info) */}
            <div className="absolute top-0 inset-x-0 z-30 flex flex-col gap-3 p-4 bg-linear-to-b from-black/60 to-transparent pointer-events-none">
                {/* Progress Bars */}
                <div className="flex gap-1 w-full">
                    {contentList.map((_, idx) => (
                        <div key={idx} className="h-1 flex-1 bg-white/30 rounded-full overflow-hidden">
                            <div
                                className="h-full bg-white rounded-full transition-all duration-75 ease-linear"
                                style={{
                                    width: idx === currentIndex ? `${progress}%` : idx < currentIndex ? '100%' : '0%'
                                }}
                            />
                        </div>
                    ))}
                </div>

                {/* User Header */}
                <div className="flex items-center justify-between pointer-events-auto">
                    <div className="flex items-center gap-3">
                        {status.profile ? (
                            <Image src={status.profile} alt={status.name} width={40} height={40} unoptimized className="size-10 rounded-full object-cover" />
                        ) : (
                            <div className="size-10 bg-gray-600 rounded-full flex items-center justify-center text-white">
                                <UserCircle2 size={24} />
                            </div>
                        )}
                        <span className="text-white font-semibold text-lg drop-shadow-md">{status.name}</span>
                    </div>

                    <button onClick={(e) => { e.stopPropagation(); onClose(); }} className="p-2 text-white hover:bg-white/20 rounded-full z-50 transition-colors">
                        <X size={28} />
                    </button>
                </div>
            </div>

            {/* Media Content */}
            <div className="relative w-full h-full max-w-md mx-auto flex items-center justify-center bg-zinc-900">

                {/* Optional: Show a loading spinner while waiting for media */}
                {!isLoaded && currentItem.type !== "text" && (
                    <div className="absolute inset-0 flex items-center justify-center z-10">
                        <div className="size-8 border-4 border-white/30 border-t-white rounded-full animate-spin" />
                    </div>
                )}

                {currentItem.type === "text" && (
                    <div className="w-full h-full flex items-center justify-center p-8 bg-linear-to-br from-blue-600 to-purple-700">
                        <p className="text-white text-4xl text-center font-semibold wrap-break-word w-full">
                            {currentItem.src}
                        </p>
                    </div>
                )}

                {currentItem.type === "image" && (
                    <Image
                        src={currentItem.src}
                        alt="Status Image"
                        fill
                        unoptimized
                        className={`object-contain transition-opacity duration-300 ${isLoaded ? 'opacity-100' : 'opacity-0'}`}
                        onLoad={() => setIsLoaded(true)} // <-- Signal image is downloaded
                    />
                )}

                {currentItem.type === "video" && (
                    <video
                        src={currentItem.src}
                        autoPlay
                        muted
                        playsInline
                        className={`w-full h-full object-contain transition-opacity duration-300 ${isLoaded ? 'opacity-100' : 'opacity-0'}`}
                        onCanPlay={() => setIsLoaded(true)} // <-- Signal video is buffered enough to play
                    />
                )}
            </div>
        </div>
    );
}