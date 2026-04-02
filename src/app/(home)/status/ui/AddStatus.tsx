'use client'

import { PlusCircle, X } from "lucide-react"
import { useState } from "react"

export default function AddStatus() {
    const [isDialogOpen, setIsDialogOpen] = useState(false)


    return <div className="">
        <button
            onClick={() => setIsDialogOpen(true)}
            className="flex gap-1 items-center cursor-pointer p-2 rounded-2xl text-2xl font-semibold text-blue-900 outline-2 outline-blue-900 hover:bg-blue-50">
                <PlusCircle className="size-8"/>
                <span>Add</span>    
            </button>

        <div>

        </div>
        {isDialogOpen &&
            <div id="overlay" className="absolute flex flex-col items-center p-10 drop-shadow-2xl z-10 top-0 bottom-0 left-0 right-0 bg-black/5">
                <div id="modal" className="relative bg-gray-50 h-full w-4xl p-3 outline outline-gray-300 rounded-2xl">
                    <button onClick={() => setIsDialogOpen(false)} className="absolute top-2 right-2 cursor-pointer hover:bg-gray-100 p-1 rounded-full">
                        <X className="stroke-gray-600 hover:stroke-red-600" />
                    </button>
                </div>
            </div>
        }
    </div>
}

