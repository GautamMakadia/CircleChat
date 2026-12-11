"use client";

import { logout } from "@/app/actions/auth";
import { DefaultProps } from "@/types/html";

import {
    ChatBubbleOvalLeftEllipsisIcon,
    UserCircleIcon,
} from "@heroicons/react/24/outline";

import {
    ChatBubbleOvalLeftEllipsisIcon as ChatBubbleOvalLeftEllipsisIconSolid,
    UserCircleIcon as UserCircleIconSolid,
} from "@heroicons/react/24/solid";

import { LogOutIcon } from "lucide-react";

import Link from "next/link";

import { usePathname } from "next/navigation";

import { ForwardRefExoticComponent, RefAttributes, SVGProps } from "react";

export enum NavigationOption {
    chat, status,
}
export type KeyOfNavigationOption = keyof typeof NavigationOption;

interface NavigationItem {
    key: KeyOfNavigationOption;
    Default: ForwardRefExoticComponent<
        Omit<SVGProps<SVGSVGElement>, "ref"> & {
            title?: string;
            titleId?: string;
        } & RefAttributes<SVGSVGElement>
    >;
    Active: ForwardRefExoticComponent<
        Omit<SVGProps<SVGSVGElement>, "ref"> & {
            title?: string;
            titleId?: string;
        } & RefAttributes<SVGSVGElement>
    >;
}

const navItems: NavigationItem[] = [
    {
        key: "chat",
        Default: ChatBubbleOvalLeftEllipsisIcon,
        Active: ChatBubbleOvalLeftEllipsisIconSolid,
    },
    {
        key: "status",
        Default: UserCircleIcon,
        Active: UserCircleIconSolid,
    },
];

export default function SideNavigation({ id, className = "" }: DefaultProps) {
    const pathname = usePathname();

    return (
        <div
            id={id}
            className={`h-full flex flex-col items-center p-3 gap-4 border-r-2 border-gray-200 ${className}`}
        >
            <div className="grow flex flex-col items-center gap-4">
                {navItems.map((item) => {
                    const isActive = pathname.includes(item.key);
                    const Icon = isActive ? item.Active : item.Default;
                    return (
                        <Link
                            href={`/${item.key}`}
                            key={item.key}
                            prefetch
                            className="p-2 text-gray-600 rounded-full 
                        data-[active=false]:hover:bg-blue-100
                        data-[active=true]:bg-blue-200 
                        data-[active=true]:text-blue-900
                        transition-all duration-200 transition-discrete"
                            data-active={isActive}
                        >
                            <Icon className="size-8" />
                        </Link>
                    );
                })}
            </div>
            <div>
                <form action={logout}>
                    {/* Pass the current path to the server action so it knows where to redirect */}
                    <input type="hidden" name="callbackUrl" value={pathname} />

                    <button
                        type="submit"
                        className="p-3 text-gray-600 rounded-full hover:bg-red-100 hover:text-red-600 transition-all duration-200 cursor-pointer flex items-center justify-center"
                        title="Log out"
                    >
                        <LogOutIcon className="size-6" />
                    </button>
                </form>
            </div>

        </div>
    );
}
