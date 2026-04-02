import { fetcher } from "@/lib/fetcher";
import { StatusData } from "@/types/status";
import { Plus, UserCircle2 } from "lucide-react";
import Image from "next/image";
import { useState } from "react";
import useSWR from "swr";
import { StatusViewerDialog } from "./StatusViewDialog"; // Adjust path if needed

export function StatusList({
    onAddClick
}: {
    onAddClick: () => void;
}) {
    // 1. Fetch Friends' Statuses
    const { 
        data: recentUpdates, 
        isLoading: isFriendsLoading, 
        error: friendsError 
    } = useSWR<StatusData[]>('/api/status', fetcher);

    // 2. Fetch My Status separately
    const { 
        data: myStatus, 
        isLoading: isMyStatusLoading 
    } = useSWR<StatusData | null>('/api/status/me', fetcher);

    const [viewingStatus, setViewingStatus] = useState<StatusData | null>(null);

    const isLoading = isFriendsLoading || isMyStatusLoading;

    if (isLoading) return <div className="p-4 text-center text-gray-500 mt-10">Loading updates...</div>;
    if (friendsError) return <div className="p-4 text-center text-red-500 mt-10">Failed to load statuses.</div>;

    return (
        <div className="flex flex-col grow overflow-y-auto no-scrollbar scroll-smooth gap-4 mt-2 px-2">

            {/* Section 1: My Status */}
            <div className="flex flex-col gap-2">
                <span className="text-sm font-bold text-gray-400 uppercase px-3 tracking-wider">My Status</span>

                {myStatus ? (
                    <div className="flex flex-row items-center w-full">
                        <div className="flex-1">
                            <StatusListItem 
                                status={myStatus} 
                                customName="My Status" 
                                onClick={() => setViewingStatus(myStatus)} 
                            />
                        </div>
                        <button
                            onClick={onAddClick}
                            className="p-3 bg-blue-50 text-blue-600 rounded-full hover:bg-blue-100 transition-colors mr-2 shrink-0 ml-2"
                            title="Add to my status"
                        >
                            <Plus size={24} strokeWidth={2.5} />
                        </button>
                    </div>
                ) : (
                    <div
                        onClick={onAddClick}
                        className="flex flex-row items-center gap-4 p-3 rounded-2xl hover:bg-gray-100 cursor-pointer transition-colors w-full"
                    >
                        <div className="relative">
                            <div className="flex items-center justify-center size-14 bg-gray-200 text-gray-500 rounded-full">
                                <UserCircle2 className="size-10 stroke-[1.5]" />
                            </div>
                            <div className="absolute bottom-0 right-0 bg-blue-600 rounded-full p-1 border-2 border-white text-white">
                                <Plus size={12} strokeWidth={4} />
                            </div>
                        </div>
                        <div className="flex flex-col flex-1 min-w-0">
                            <span className="text-xl font-semibold text-gray-800">My Status</span>
                            <span className="text-sm font-medium text-gray-500">Tap to add status update</span>
                        </div>
                    </div>
                )}
            </div>

            <hr className="border-gray-200 mx-4 my-2" />

            {/* Section 2: Recent Updates */}
            <div className="flex flex-col gap-2">
                <span className="text-sm font-bold text-gray-400 uppercase px-3 tracking-wider">Recent Updates</span>

                {!recentUpdates || recentUpdates.length === 0 ? (
                    <div className="p-4 text-center text-gray-400 font-medium">No recent updates</div>
                ) : (
                    recentUpdates.map((st) => (
                        <StatusListItem key={st.id} status={st} onClick={() => setViewingStatus(st)} />
                    ))
                )}
            </div>

            {viewingStatus && (
                <StatusViewerDialog
                    status={viewingStatus}
                    onClose={() => setViewingStatus(null)}
                />
            )}
        </div>
    );
}

// Keep your existing StatusListItem function down here...

function StatusListItem({ status, customName, onClick }: { status: StatusData, customName?: string, onClick: () => void }) {
    const profileImg = status.profile || status.profile;
    const userName = customName || status.name || status.name || 'Unknown User';
    return (
        <div
            onClick={onClick}
            className="flex flex-row items-center gap-4 p-3 rounded-2xl hover:bg-gray-100 cursor-pointer transition-colors w-full"
        >
            <div className="relative rounded-full bg-gradient-to-tr from-blue-500 to-green-500 p-[3px]">
                <div className="block bg-white p-[2px] rounded-full">
                    {profileImg ? (
                        <Image src={profileImg} alt={userName} width={56} height={56} unoptimized className="size-14 rounded-full object-cover bg-gray-100" />
                    ) : (
                        <div className="flex items-center justify-center size-14 bg-blue-50 text-blue-700 rounded-full">
                            <UserCircle2 className="size-10 stroke-[1.5]" />
                        </div>
                    )}
                </div>
            </div>

            <div className="flex flex-col flex-1 min-w-0">
                <span className="text-xl font-semibold text-gray-800 truncate">
                    {userName}
                </span>
                <span className="text-sm font-medium text-gray-500">
                    {status.content?.length || 0} {(status.content?.length || 0) === 1 ? 'update' : 'updates'}
                </span>
            </div>
        </div>
    );
}