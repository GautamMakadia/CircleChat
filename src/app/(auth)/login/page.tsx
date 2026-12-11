"use client"

import { useRouter } from "next/navigation";
import InputGroup from "../_components/input-group"
import useSWRMutation from "swr/mutation";
import { FormEvent } from "react";
import "./style.css"
import Link from "next/link";

async function loginRequest(
    url: string,
    { arg }: { arg: { email: string; password: string } }
) {
    const res = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(arg),
    });

    if (!res.ok) {
        throw new Error((await res.json()).error);
    }

    return res.json();
}

export default function LoginPage() {

    const router = useRouter();

    const {
        trigger, isMutating, error, data
    } = useSWRMutation("/api/login", loginRequest);

    async function onSubmit(e: FormEvent<HTMLFormElement>) {
        e.preventDefault();

        const formData = new FormData(e.currentTarget)
        const email = formData.get("email")!.toString()
        const password = formData.get("password")!.toString()!;

        await trigger({ email, password });
        router.push("/chat");
    }

    return <form onSubmit={onSubmit} id="login-form"
        className="flex flex-col items-center-safe w-xs outline-2 outline-neutral-100 rounded-2xl p-5">

        <h1 className=" mt-2 mb-5 text-4xl font-semibold text-gray-700 text-center">Circle Chat Login</h1>

        <div id="form-controlls" className="flex flex-col items-center gap-3">
            <InputGroup lable="Email" htmlFor="email">
                <input id="email-input" type="email" name="email" className="outline-2 outline-neutral-200 hover:outline-neutral-300 rounded-md text-neutral-800 text-lg py-1 px-2" required />
            </InputGroup>
            <InputGroup lable="Password" htmlFor="password">
                <input id="password-input" type="password" name="password" className="outline-2 outline-neutral-200 hover:outline-neutral-300 rounded-md text-neutral-800 text-lg py-1 px-2" required />
            </InputGroup>
            <input id="login-btn" className="py-1 mt-1 text-lg rounded-lg w-full bg-blue-500 cursor-pointer hover:bg-blue-600  text-white" type="submit" value={isMutating ? "Logging in..." : "Login"} />

            <Link href={"/signup"} className="py-1 mt-1 w-full text-center hover:text-blue-700">SignUp</Link>
        </div>
        <div className="text-center mt-3">
            {error && <span className="text-red-600">{error.message}</span>}
            {data && <span className="text-green-600">Login Successfull</span>}
        </div>
    </form>
}

