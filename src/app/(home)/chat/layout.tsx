import { ReactNode } from "react";
import { ChatListView } from "./_component/ChatListView";

export default async function ChatLayout({
    children,
}: Readonly<{
    children: ReactNode,
}>) {

    return (
        <div className="h-dvh flex flex-row">
            <ChatListView />
            <div id="chat-main-container" className="grow h-dvh">
                {children}
            </div>
        </div>
    );
}


