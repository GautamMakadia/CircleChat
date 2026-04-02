import * as userService from "@/service/user.service";
import { MeResponse } from "@/types/user";
import { headers } from "next/headers";
import { NextResponse } from "next/server";



export async function GET(): Promise<NextResponse<MeResponse>> {
    const userId = (await headers()).get("x-user-id")!

    const user = await userService.findUserById(userId)

    return NextResponse.json(user as MeResponse)
}