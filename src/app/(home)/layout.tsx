import { headers } from "next/headers";
import { ReactNode } from "react";
import SideNavigation, { KeyOfNavigationOption } from "./_component/SideNav";

const navOption: KeyOfNavigationOption[] = ['chat', 'status']

export default async function HomeLayout({
    children,
}: Readonly<{
    children: ReactNode,
}>) {
    // const url = (await headers()).get("x-url")! 
    
    // let active: KeyOfNavigationOption = 'chat'
    
    // navOption.forEach((path) => {
    //     if (url.startsWith(`/${path}`)) {
    //         active = path 
    //     }
    // })
    
    return (
        <div className="h-dvh w-dvw flex flex-row">
            <SideNavigation  /> 
            <div className="grow">
                {children}
            </div>
        </div>
    );
}
