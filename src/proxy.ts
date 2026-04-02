import { NextRequest, NextResponse } from "next/server";
import { deleteSession, getSession } from "./lib/session";
import { verifyToken } from "./lib/auth";
import * as userService from "@/service/user.service"

const publicRoutes = ["/api/login", "/api/signup", "/login", "/signup"];

const homeRoute = "/";

export default async function proxy(request: NextRequest) {
    const { pathname } = request.nextUrl;

    if (pathname == "/") return NextResponse.redirect(new URL("/chat", request.url))

    const headers = new Headers(request.headers)
    headers.set('x-url', pathname)

    const isPublicRoute = publicRoutes.some((p) => pathname.startsWith(p));
    const session = getSession(request);

    if (isPublicRoute) {
        if (session) {
            return NextResponse.redirect(new URL(homeRoute, request.url));
        }
        return NextResponse.next();
    }

    if (!session) {
        if (pathname.startsWith("/api")) {
            return NextResponse.json(
                { error: "Unauthorized" },
                { status: 401 },
            );
        }

        return NextResponse.redirect(new URL("/login", request.url));
    }

    try {
        const payload = verifyToken(session);
        const user = await userService.checkUserExistById(payload.id)

        if (!user) {
            await deleteSession(request)
            return NextResponse.redirect(new URL("/login", request.url))
        }

        headers.set("x-user-id", payload.id);
        console.log({userId: payload.id})
        return NextResponse.next({ headers });
    } catch {
        if (pathname.startsWith("/api")) {
            return NextResponse.json(
                { error: "Unauthorized" },
                { status: 401 },
            );
        }

        return NextResponse.redirect(new URL("/login", request.url));
    }
}

export const config = {
    matcher: ["/((?!_next/static|_next/image|.*\\.png$).*)"],
};
