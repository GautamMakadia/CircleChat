"use client"

import { useSocket } from "@/context/SocketContext";
import { fetcher } from "@/lib/fetcher";
import { UserSearchResult } from "@/service/user.service";
import { Chat } from "@/prisma/generated/client";
import { ChangeEvent, FormEvent, useEffect, useState } from "react";
import useSWR from "swr";
import { useDebounce } from "use-debounce";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { X } from "lucide-react";
import { useMe } from "@/context/UserContext";

interface GroupMember {
    id: string;
    name: string;
    profile: string | null;
    isAdmin: boolean;
}

export function GroupChatForm() {
    const [name, setName] = useState("");
    const [description, setDescription] = useState("");
    const [profileFile, setProfileFile] = useState<File | null>(null);

    const [searchTerm, setSearchTerm] = useState('');
    const [searchDebounce] = useDebounce(searchTerm, 500);
    const [members, setMembers] = useState<GroupMember[]>([]);
    const [isSubmitting, setIsSubmitting] = useState(false);

    const socket = useSocket();
    const router = useRouter();

    const me = useMe()

    const {
        data: users,
        error,
        isLoading
    } = useSWR<UserSearchResult[]>(searchDebounce ? `/api/user?q=${searchDebounce}` : null, fetcher);

    // Listen for the created chat to redirect, similar to DirectChat
    useEffect(() => {
        const onNewChat = (chat: Chat) => {
            setIsSubmitting(false);
            router.push(`/chat/${chat.id}`);
        };

        socket?.on("newChat", onNewChat);

        return () => {
            socket?.off("newChat", onNewChat);
        };
    }, [socket, router]);

    const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files.length > 0) {
            setProfileFile(e.target.files[0]);
        }
    };

    const onUserAdd = (user: UserSearchResult) => {
        setMembers(prev => [...prev, {
            id: user.id,
            name: user.name,
            profile: user.profile,
            isAdmin: false
        }]);
        setSearchTerm(''); // Optional: clear search after adding
    };

    const onRemoveMember = (id: string) => {
        setMembers(prev => prev.filter(m => m.id !== id));
    };

    const onToggleAdmin = (id: string) => {
        setMembers(prev => prev.map(m =>
            m.id === id ? { ...m, isAdmin: !m.isAdmin } : m
        ));
    };

    const onSubmit = async (e: FormEvent) => {
        e.preventDefault();

        if (!name.trim()) return alert("Group name is required");
        if (members.length === 0) return alert("Please add at least one member");

        setIsSubmitting(true);

        socket?.emit("newGroupChat", {
            name,
            description,
            members: members.map(m => ({ id: m.id, isAdmin: m.isAdmin })),
            profile: profileFile ? {
                buffer: await profileFile.arrayBuffer(),
                ext: profileFile.name.split(".").pop()!,
                fileName: profileFile.name,
                mimeType: profileFile.type,
                size: profileFile.size.toString()
            } : null
        });
    };

    // Filter out users that are already in the members list
    const filteredUsers = users?.filter(
        user => !members.some(member => member.id === user.id)
    );

    return (
        <form onSubmit={onSubmit} className="flex flex-col gap-5 grow w-3xl mx-auto">
            <div className="flex flex-row gap-5">
                {/* Group Details */}
                <div className="flex flex-col gap-3 p-5 bg-white rounded-2xl shadow-sm">
                    <h2 className="text-2xl font-semibold text-neutral-800 mb-2">Group Details</h2>

                    <div className="flex flex-col w-full gap-1">
                        <label htmlFor="group-name" className="font-medium text-gray-700">Name *</label>
                        <input
                            type="text"
                            id="group-name"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            placeholder="e.g. Weekend Plan"
                            required
                            className="outline outline-gray-300 bg-white rounded-lg px-3 py-2 text-lg hover:outline-blue-600 focus:outline-blue-600 focus:outline-2 transition-all"
                        />
                    </div>

                    <div className="flex flex-col w-full gap-1">
                        <label htmlFor="desc" className="font-medium text-gray-700">Description</label>
                        <input
                            type="text"
                            id="desc"
                            value={description}
                            onChange={(e) => setDescription(e.target.value)}
                            placeholder="What is this group for?"
                            className="outline outline-gray-300 bg-white rounded-lg px-3 py-2 text-lg hover:outline-blue-600 focus:outline-blue-600 focus:outline-2 transition-all"
                        />
                    </div>

                    <div className="flex flex-col w-full gap-1">
                        <label htmlFor="profile" className="font-medium text-gray-700">Group Profile Picture</label>
                        <input
                            type="file"
                            id="profile"
                            accept="image/*"
                            onChange={handleFileChange}
                            className="outline outline-gray-300 bg-white rounded-lg px-3 py-2 hover:outline-blue-600 focus:outline-blue-600 transition-all file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100 cursor-pointer"
                        />
                    </div>
                </div>



                {/* Search Section */}
                <div className="flex flex-col items-center grow w-full gap-3 p-5 bg-white rounded-2xl shadow-sm">
                    <h3 className="text-xl font-semibold text-neutral-800 self-start">Add Members</h3>
                    <input
                        type="text"
                        id="user-search"
                        value={searchTerm}
                        placeholder="Search Users by name..."
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-full bg-neutral-50 outline-gray-300 text-lg text-neutral-800 px-4 py-2 rounded-xl outline hover:outline-blue-600 focus:outline-blue-600 focus:outline-2 transition-all"
                    />

                    <div className="w-full flex flex-col gap-2 mt-2 items-center min-h-[200px]">
                        {!searchDebounce &&
                            <div className="flex flex-col items-center justify-center h-full flex-1 text-gray-400">
                                <div>Start typing to search...</div>
                            </div>
                        }
                        {isLoading &&
                            <div className="flex flex-col items-center justify-center h-full flex-1 text-blue-500">
                                <div>Searching Users...</div>
                            </div>
                        }
                        {error &&
                            <div className="flex flex-col items-center justify-center h-full flex-1 text-red-500">
                                <div>Error while fetching users</div>
                            </div>
                        }
                        {searchDebounce && filteredUsers && filteredUsers.length === 0 &&
                            <div className="flex flex-col items-center justify-center h-full flex-1 text-gray-500">
                                <div>No matching users found!</div>
                            </div>
                        }
                        {
                            filteredUsers?.map((user) => (
                                <UserItem key={user.id} user={user} onClick={onUserAdd} />
                            ))
                        }
                    </div>
                </div>
            </div>

            {/* Selected Members */}

            <div className="flex flex-col gap-3 grow  p-5 bg-white rounded-2xl shadow-sm">
                <h3 className="text-xl font-semibold text-neutral-800">Selected Members ({members.length})</h3>
                <div className="flex flex-col gap-2 max-h-48 overflow-y-auto pr-2">
                    {members.map(member => (
                        <div key={member.id} className="flex items-center justify-between p-2 rounded-lg bg-gray-50 border border-gray-100">
                            <div className="flex items-center gap-3">
                                {member.profile ? (
                                    <Image width={32} height={32} alt={member.name} src={member.profile} unoptimized className="size-8 rounded-full object-cover" />
                                ) : (
                                    <span className="flex items-center justify-center size-8 bg-blue-100 text-blue-700 rounded-full font-semibold">
                                        {member.name.charAt(0).toUpperCase()}
                                    </span>
                                )}
                                <span className="font-medium text-gray-800">{member.name}</span>
                            </div>
                            <div className="flex items-center gap-4">
                                <label className="flex items-center gap-1 text-gray-600 cursor-pointer">
                                    <input
                                        type="checkbox"
                                        checked={member.isAdmin}
                                        onChange={() => onToggleAdmin(member.id)}
                                        className="rounded text-blue-600 focus:ring-blue-500 cursor-pointer"
                                    />
                                    Admin
                                </label>
                                <button
                                    type="button"
                                    onClick={() => onRemoveMember(member.id)}
                                    className="text-red-500 hover:text-red-700 p-1 rounded-md hover:bg-red-50 transition-colors"
                                >
                                    <X size={18} />
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            </div>


            {/* Submit Button */}
            <button
                type="submit"
                disabled={isSubmitting || !name.trim() || members.length === 0}
                className="w-full bg-blue-900 text-white font-semibold text-xl py-3 rounded-2xl hover:bg-blue-800 transition-colors disabled:bg-gray-300 disabled:cursor-not-allowed shadow-md"
            >
                {isSubmitting ? "Creating Group..." : "Create Group"}
            </button>
        </form>
    );
}

function UserItem({
    user,
    onClick
}: {
    user: UserSearchResult,
    onClick: (user: UserSearchResult) => void
}) {
    return (
        <div
            onClick={() => onClick(user)}
            className="w-full flex flex-row items-center gap-4 rounded-xl p-3 hover:cursor-pointer hover:bg-neutral-50 outline outline-1 outline-transparent hover:outline-gray-200 transition-all"
        >
            {user.profile ? (
                <Image
                    width={50}
                    height={50}
                    alt="user profile"
                    src={user.profile}
                    unoptimized
                    className="size-12 rounded-full object-cover border border-gray-200"
                />
            ) : (
                <div className="flex items-center justify-center size-12 bg-blue-100 rounded-full text-xl font-semibold text-blue-700">
                    {user.name.charAt(0).toUpperCase()}
                </div>
            )}

            <div className="flex flex-col">
                <span className="text-lg text-neutral-800 font-medium">{user.name}</span>
            </div>

            <div className="ml-auto text-blue-600 font-medium px-3 py-1 bg-blue-50 rounded-full hover:bg-blue-100">
                Add
            </div>
        </div>
    );
}