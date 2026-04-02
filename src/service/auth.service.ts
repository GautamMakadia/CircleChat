
import { verifyPassword } from "@/lib/auth";
import * as userService from "./user.service";

export type LoginResult =
    | { ok: true, userId: string }
    | { ok: false, error: string }

export async function login(email: string, password: string): Promise<LoginResult> {
    const user = await userService.checkUserExistByEmail(email)

    if (!user) {
        return {
            ok: false,
            error: "Invalid user!"
        }
    }

    if (!(await verifyPassword(password, user.passwordHash))) {
        return {
            ok: false, error: "Invalid password!"
        }
    }

    return { ok: true, userId: user.id }
}

