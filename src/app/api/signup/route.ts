import { encodePassword, generateSha256 } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";
import { saveMediaFile } from "@/lib/file";
import { MeResponse } from "@/types/user";

export async function POST(req: Request) {
    const formData = await req.formData();

    const name = formData.get("name") as string;
    const email = formData.get("email") as string;
    const password = formData.get("password") as string;
    const file = formData.get("profile") as File | null;

    try {
        const user = await prisma.user.findUnique({ select: { id: true }, where: { email } })

        if (user?.id) {
            return NextResponse.json({ message: "User Already Exists!" }, { status: 409 })
        }

        let profile: string | undefined

        if (file) {
            profile = await saveMediaFile(file)
        }

        const newUser: MeResponse = await prisma.user.create({
            data: {
                email, name,
                passwordHash: await encodePassword(password),
                profile,
                publicKey: generateSha256(`${name}_${email}}`)
            }
        })

        return NextResponse.json(newUser)

    } catch (error) {

        if (error instanceof Error) {
            console.error(error)
            return NextResponse.json({ error: error.message }, { status: 501 })
        }
    }
}