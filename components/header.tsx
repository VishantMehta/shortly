"use client";

import { createBrowserClient } from "@supabase/ssr";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Button } from "./ui/button";
import { ThemeToggle } from "./theme-toggle";
import Link from "next/link";
import type { User } from "@supabase/supabase-js";

export function Header() {
    const [user, setUser] = useState<User | null>(null);
    const router = useRouter();
    const supabase = createBrowserClient(
        process.env.NEXT_PUBLIC_SUPABASE_URL!,
        process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
    );

    useEffect(() => {
        const getUser = async () => {
            const {
                data: { user },
            } = await supabase.auth.getUser();
            setUser(user);
        };
        getUser();
    }, [supabase]);

    const handleSignOut = async () => {
        await supabase.auth.signOut();
        setUser(null);
        router.refresh();
    };

    return (
        <header className="absolute top-0 left-0 w-full p-4 flex justify-between items-center z-20">
            <Link href="/" className="text-lg font-bold text-gray-800 dark:text-gray-200">
                Shortly
            </Link>
            <div className="flex items-center space-x-2">
                <ThemeToggle />
                {user ? (
                    <>
                        <Button variant="ghost" onClick={() => router.push("/dashboard")}>
                            Dashboard
                        </Button>
                        <Button variant="outline" onClick={handleSignOut}>
                            Sign Out
                        </Button>
                    </>
                ) : (
                    <>
                        <Button variant="ghost" onClick={() => router.push("/login")}>
                            Login
                        </Button>
                        <Button onClick={() => router.push("/signup")}>Sign Up</Button>
                    </>
                )}
            </div>
        </header>
    );
}