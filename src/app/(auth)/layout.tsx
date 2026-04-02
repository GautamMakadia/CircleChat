import React from "react";

export default function AuthLayout({
    children,
}: Readonly<{ children: React.ReactNode }>) {
    return (
        <div
            id="auth-layout"
            className="flex flex-col items-center justify-center h-dvh"
        >
            {children}
        </div>
    );
}
