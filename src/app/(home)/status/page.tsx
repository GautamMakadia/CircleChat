"use client"

import { ImageIcon, X, Type } from "lucide-react";
import { useState } from "react";
import { StatusList } from "./ui/StatusList";
import { TextStatusCreate } from "./ui/TextStatusCreate";
import { MediaStatusCreate } from "./ui/MediaStatusCreate";

export default function StatusPage() {
    // We only need one boolean to manage the creation dialog now
    const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);

    return (
        <div className="h-full flex flex-col p-2 w-md border-r border-gray-300 relative">
            <div className="flex flex-row justify-between items-baseline gap-5 text-gray-700 font-semibold p-4 pb-2">
                <span className="text-4xl text-blue-900 font-bold tracking-tight">Status</span>
            </div>
            
            <StatusList 
                onAddClick={() => setIsCreateDialogOpen(true)} 
            />
            
            {/* Unified Creation Dialog */}
            {isCreateDialogOpen && (
                <CreateStatusDialog onClose={() => setIsCreateDialogOpen(false)} />
            )}
        </div>
    )
}

// --- Unified Create Status Dialog ---

type CreationStep = 'select' | 'text' | 'media';

export function CreateStatusDialog({ onClose }: { onClose: () => void }) {
    const [step, setStep] = useState<CreationStep>('select');

    // 1. Selection Step
    if (step === 'select') {
        return (
            <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/40 backdrop-blur-sm">
                <div className="absolute inset-0 cursor-pointer" onClick={onClose} />

                <div className="relative bg-white rounded-3xl p-6 flex flex-col gap-5 shadow-2xl z-10 w-80 animate-in zoom-in-95 duration-200">
                    <div className="flex justify-between items-center mb-2">
                        <h3 className="text-2xl font-bold text-gray-800">Create Status</h3>
                        <button onClick={onClose} className="p-2 bg-gray-100 rounded-full hover:bg-gray-200 text-gray-600 transition-colors">
                            <X size={20} strokeWidth={2.5} />
                        </button>
                    </div>

                    <div className="flex flex-col gap-3">
                        <button 
                            onClick={() => setStep('text')}
                            className="flex items-center gap-4 p-4 rounded-2xl bg-blue-50 hover:bg-blue-100 transition-colors text-blue-800 font-semibold text-lg"
                        >
                            <div className="p-3 bg-blue-200 rounded-full">
                                <Type size={24} className="text-blue-900" />
                            </div>
                            Text Status
                        </button>

                        <button 
                            onClick={() => setStep('media')}
                            className="flex items-center gap-4 p-4 rounded-2xl bg-purple-50 hover:bg-purple-100 transition-colors text-purple-800 font-semibold text-lg"
                        >
                            <div className="p-3 bg-purple-200 rounded-full">
                                <ImageIcon size={24} className="text-purple-900" />
                            </div>
                            Image / Video
                        </button>
                    </div>
                </div>
            </div>
        )
    }

    // 2. Text Creation Step
    if (step === 'text') {
        return <TextStatusCreate onClose={onClose} onBack={() => setStep('select')} />
    }

    // 3. Media Creation Step
    if (step === 'media') {
        return <MediaStatusCreate onClose={onClose} onBack={() => setStep('select')} />
    }

    return null;
}