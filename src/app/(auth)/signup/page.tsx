"use client"

import { useRouter } from "next/navigation";
import InputGroup from "../_components/input-group";
import useSWRMutation from "swr/mutation";
import { FormEvent } from "react";
import "./style.css";
import Link from "next/link";

// Utility to generate a SHA-256 hash on the client
async function generateSHA256(message: string) {
    const msgBuffer = new TextEncoder().encode(message);
    const hashBuffer = await crypto.subtle.digest("SHA-256", msgBuffer);
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    return hashArray.map(b => b.toString(16).padStart(2, "0")).join("");
}

// Fetcher takes FormData instead of a JSON object so we can send the file
async function signupRequest(
    url: string,
    { arg }: { arg: FormData }
) {
    const res = await fetch(url, {
        method: "POST",
        credentials: "include",
        body: arg,
    });

    if (!res.ok) {
        throw new Error((await res.json()).error || "An error occurred during signup");
    }

    return res.json();
}

export default function SignupPage() {
    const router = useRouter();

    const {
        trigger, isMutating, error, data
    } = useSWRMutation("/api/signup", signupRequest);

    async function onSubmit(e: FormEvent<HTMLFormElement>) {
        e.preventDefault();

        const formData = new FormData(e.currentTarget);

        // Extract data to generate the public key
        const name = formData.get("name")?.toString() || "";
        const email = formData.get("email")?.toString() || "";

        // Generate SHA256 key from user data and append it to the payload
        const publicKey = await generateSHA256(`${name}:${email}`);
        formData.append("publicKey", publicKey);

        // Trigger the mutation with the constructed FormData
        await trigger(formData);

        // Redirect to chat upon successful registration
        router.push("/chat");
    }

    return (
        <form
            onSubmit={onSubmit}
            id="signup-form"
            className="flex flex-col items-center-safe w-s outline-2 outline-neutral-100 rounded-2xl p-5"
        >
            <h1 className="mt-2 mb-5 text-4xl font-semibold text-gray-700 text-center">Circle Chat Signup</h1>

            <div id="form-controlls" className="flex flex-col gap-3 w-full">
                <InputGroup lable="Name" htmlFor="name">
                    <input
                        id="name-input"
                        type="text"
                        name="name"
                        className="outline-2 outline-neutral-200 hover:outline-neutral-300 rounded-md text-neutral-800 text-lg py-1 px-2 w-full"
                        required
                    />
                </InputGroup>

                <InputGroup lable="Email" htmlFor="email">
                    <input
                        id="email-input"
                        type="email"
                        name="email"
                        className="outline-2 outline-neutral-200 hover:outline-neutral-300 rounded-md text-neutral-800 text-lg py-1 px-2 w-full"
                        required
                    />
                </InputGroup>

                <InputGroup lable="Password" htmlFor="password">
                    <input
                        id="password-input"
                        type="password"
                        name="password"
                        className="outline-2 outline-neutral-200 hover:outline-neutral-300 rounded-md text-neutral-800 text-lg py-1 px-2 w-full"
                        required
                        minLength={6}
                    />
                </InputGroup>

                <InputGroup lable="Profile Photo" htmlFor="profile">
                    <input
                        id="profile-input"
                        type="file"
                        name="profile"
                        accept="image/*"
                        className="outline-2 outline-neutral-200 hover:outline-neutral-300 rounded-md text-neutral-800 text-sm py-1 px-2 w-full file:mr-4 file:py-1 file:px-3 file:rounded-md file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
                    />
                </InputGroup>

                <input
                    id="signup-btn"
                    className="py-1 mt-1 text-lg rounded-lg w-full bg-blue-500 cursor-pointer hover:bg-blue-600 text-white disabled:bg-blue-300 disabled:cursor-not-allowed"
                    type="submit"
                    disabled={isMutating}
                    value={isMutating ? "Signing up..." : "Sign Up"}
                />
                <Link href={"/login"} className="py-1 mt-1 w-full text-center hover:text-blue-700">Login</Link>

            </div>

            <div className="text-center mt-3">
                {error && <span className="text-red-600">{error.message}</span>}
                {data && <span className="text-green-600">Signup Successful!</span>}
            </div>
        </form>
    );
}