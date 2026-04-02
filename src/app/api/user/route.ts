import * as userService from "@/service/user.service";
import { headers } from "next/headers";
import { NextRequest, NextResponse } from "next/server";

export async function GET(request: NextRequest) {
    const search = request.nextUrl.searchParams
    const userId = (await headers()).get("x-user-id")!
    const query = search.get("q")

    if (!query) {
        return NextResponse.json("No query found", { status: 406 })
    }

    const users = await userService.searchUsers(query, userId)

    if (users.length == 0) {
        return NextResponse.json([], { status: 404 })
    }

    return NextResponse.json(users)
}