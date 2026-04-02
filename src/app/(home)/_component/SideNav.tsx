"use client";

import { DefaultProps } from "@/types/html";

import {
    ChatBubbleOvalLeftEllipsisIcon,
    UserCircleIcon,
} from "@heroicons/react/24/outline";

import {
    ChatBubbleOvalLeftEllipsisIcon as ChatBubbleOvalLeftEllipsisIconSolid,
    UserCircleIcon as UserCircleIconSolid,
} from "@heroicons/react/24/solid";
import Link from "next/link";
import { usePathname } from "next/navigation";

import { ForwardRefExoticComponent, RefAttributes, SVGProps } from "react";

export enum NavigationOption {
    chat,
    status,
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
    );
}
