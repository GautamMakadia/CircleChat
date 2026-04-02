"use client"

import { fetcher } from "@/lib/fetcher";
import { SWRConfig } from "swr";

export default function SwrProvider({ children }: { children: React.ReactNode }) {
    return (
        <SWRConfig
            value={{ fetcher: fetcher, revalidateOnFocus: false, }}
        >
            {children}
        </SWRConfig>
    );
}