import { NextRequest, NextResponse } from "next/server";
import { headers } from "next/headers";
import * as statusService from "@/service/status.service";

export async function GET(req: NextRequest) {
    try {
        const headersList = await headers();
        const userId = headersList.get("x-user-id");
        
        if (!userId) {
            return new NextResponse("Unauthorized", { status: 401 });
        }

        const myStatus = await statusService.findMyStatus(userId);
        
        return NextResponse.json(myStatus);
    } catch (error) {
        console.error(error);
        return new NextResponse("Internal Server Error", { status: 500 });
    }
}