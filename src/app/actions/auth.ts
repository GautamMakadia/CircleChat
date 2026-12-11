"use server";

import { deleteSession } from "@/lib/session";
import { redirect } from "next/navigation";

export async function logout(formData: FormData) {
    // 1. Delete the session cookie
    await deleteSession();

    // 2. Grab the callback URL from the hidden form input (fallback to home)
    const callbackUrl = formData.get("callbackUrl")?.toString() || "/";

    // 3. Redirect the user
    // Note: redirect() throws an error that Next.js catches to perform the navigation,
    // so it must not be caught in a try/catch block.
    redirect(callbackUrl);
}