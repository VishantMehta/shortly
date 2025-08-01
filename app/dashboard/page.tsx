"use client";

import { createClientComponentClient } from "@supabase/auth-helpers-nextjs";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { ThemeToggle } from "@/components/theme-toggle";
import { useEffect, useState } from "react";
import { Link as LinkIcon, Copy, Check } from "lucide-react";

type Link = {
    id: number;
    short_code: string;
    original_url: string;
};

export default function DashboardPage() {
    const router = useRouter();
    const supabase = createClientComponentClient();
    const [links, setLinks] = useState<Link[]>([]);
    const [loading, setLoading] = useState(true);
    const [copiedId, setCopiedId] = useState<number | null>(null);

    useEffect(() => {
        const getLinks = async () => {
            const {
                data: { user },
            } = await supabase.auth.getUser();
            if (user) {
                const { data, error } = await supabase
                    .from("links")
                    .select("id, short_code, original_url")
                    .eq("user_id", user.id);

                if (data) {
                    setLinks(data);
                }
            }
            setLoading(false);
        };
        getLinks();
    }, [supabase]);

    const handleSignOut = async () => {
        await supabase.auth.signOut();
        router.push("/");
        toast.success("Signed out successfully!");
    };

    const handleCopy = (shortCode: string, id: number) => {
        const url = `${window.location.origin}/${shortCode}`;
        navigator.clipboard.writeText(url);
        setCopiedId(id);
        toast.info("Copied to clipboard!");
        setTimeout(() => setCopiedId(null), 2000);
    };

    return (
        <div className="min-h-screen">
            <header className="flex items-center justify-between p-4 border-b border-slate-200/80 dark:border-slate-700">
                <h1 className="text-2xl font-bold">Dashboard</h1>
                <div className="flex items-center space-x-4">
                    <Button variant="outline" onClick={() => router.push('/')}>Home</Button>
                    <ThemeToggle />
                    <Button variant="ghost" onClick={handleSignOut}>
                        Sign Out
                    </Button>
                </div>
            </header>

            <main className="p-4 md:p-8">
                {loading ? (
                    <p>Loading your links...</p>
                ) : links.length > 0 ? (
                    <div className="space-y-4">
                        {links.map((link) => (
                            <div
                                key={link.id}
                                className="flex items-center justify-between p-4 bg-white/60 dark:bg-slate-800/30
                           backdrop-blur-lg rounded-lg border border-slate-200/80 dark:border-slate-700"
                            >
                                <div>
                                    <p className="font-semibold text-blue-600 dark:text-blue-400">
                                        {window.location.origin}/{link.short_code}
                                    </p>
                                    <p className="text-sm text-slate-500 truncate max-w-xs md:max-w-md">
                                        {link.original_url}
                                    </p>
                                </div>
                                <Button
                                    variant="ghost"
                                    size="icon"
                                    onClick={() => handleCopy(link.short_code, link.id)}
                                >
                                    {copiedId === link.id ? (
                                        <Check className="h-5 w-5 text-green-500" />
                                    ) : (
                                        <Copy className="h-5 w-5 text-slate-500" />
                                    )}
                                </Button>
                            </div>
                        ))}
                    </div>
                ) : (
                    <div className="text-center py-12 border-2 border-dashed border-slate-300 dark:border-slate-700 rounded-lg">
                        <h2 className="text-xl font-semibold">No Links Yet</h2>
                        <p className="mt-2 text-slate-500">
                            Create your first short link from the home page!
                        </p>
                    </div>
                )}
            </main>
        </div>
    );
}