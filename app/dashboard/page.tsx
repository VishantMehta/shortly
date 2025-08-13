// app/dashboard/page.tsx
"use client";

import { createBrowserClient } from "@supabase/ssr";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { ThemeToggle } from "@/components/theme-toggle";
import { useEffect, useState, useRef } from "react";
import { Link as LinkIcon, Copy, Check, BarChart2, QrCode, Download } from "lucide-react"; // Added QrCode and Download icons
import { QRCodeCanvas } from "qrcode.react"; // Import the QR code component
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog"; // Import Dialog components

type LinkWithClicks = {
    id: number;
    short_code: string;
    original_url: string;
    click_count: number;
};

export default function DashboardPage() {
    const router = useRouter();
    const supabase = createBrowserClient(
        process.env.NEXT_PUBLIC_SUPABASE_URL!,
        process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
    );
    const [links, setLinks] = useState<LinkWithClicks[]>([]);
    const [loading, setLoading] = useState(true);
    const [copiedId, setCopiedId] = useState<number | null>(null);
    // --- NEW STATE for QR Code Modal ---
    const [selectedLink, setSelectedLink] = useState<LinkWithClicks | null>(null);
    const qrCodeRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const getLinks = async () => {
            const { data, error } = await supabase.rpc('get_links_with_click_counts');
            if (error) {
                console.error("Error fetching links:", error);
                toast.error("Could not load your links.");
            } else if (data) {
                setLinks(data);
            }
            setLoading(false);
        };
        getLinks();
    }, [supabase]);

    const handleSignOut = async () => {
        await supabase.auth.signOut();
        router.push("/");
    };

    const handleCopy = (shortCode: string, id: number) => {
        const url = `${window.location.origin}/${shortCode}`;
        navigator.clipboard.writeText(url);
        setCopiedId(id);
        toast.info("Copied to clipboard!");
        setTimeout(() => setCopiedId(null), 2000);
    };

    const getFullShortUrl = (shortCode: string) => {
        return `${window.location.origin}/${shortCode}`;
    };

    // --- NEW: Function to download the QR code ---
    const handleDownload = () => {
        if (qrCodeRef.current) {
            const canvas = qrCodeRef.current.querySelector('canvas');
            if (canvas) {
                const pngUrl = canvas
                    .toDataURL("image/png")
                    .replace("image/png", "image/octet-stream");
                let downloadLink = document.createElement("a");
                downloadLink.href = pngUrl;
                downloadLink.download = `${selectedLink?.short_code}-qrcode.png`;
                document.body.appendChild(downloadLink);
                downloadLink.click();
                document.body.removeChild(downloadLink);
            }
        }
    };

    return (
        <Dialog onOpenChange={(open) => !open && setSelectedLink(null)}>
            <div className="min-h-screen">
                <header className="flex items-center justify-between p-4 border-b border-slate-200/80 dark:border-slate-700">
                    <h1 className="text-2xl font-bold">Dashboard</h1>
                    <div className="flex items-center space-x-4">
                        <Button variant="outline" onClick={() => router.push('/')}>Home</Button>
                        <ThemeToggle />
                        <Button variant="ghost" onClick={handleSignOut}>Sign Out</Button>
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
                                    className="grid grid-cols-3 items-center gap-4 p-4 bg-white/60 dark:bg-slate-800/30
                             backdrop-blur-lg rounded-lg border border-slate-200/80 dark:border-slate-700"
                                >
                                    <div className="col-span-2 md:col-span-1">
                                        <p className="font-semibold text-blue-600 dark:text-blue-400 truncate">
                                            {getFullShortUrl(link.short_code)}
                                        </p>
                                        <p className="text-sm text-slate-500 truncate max-w-xs md:max-w-md">
                                            {link.original_url}
                                        </p>
                                    </div>
                                    <div className="flex items-center justify-end md:justify-center">
                                        <div className="flex items-center space-x-1 text-slate-500 dark:text-slate-400">
                                            <BarChart2 className="h-4 w-4" />
                                            <span className="font-semibold">{link.click_count}</span>
                                        </div>
                                    </div>
                                    <div className="col-span-3 md:col-span-1 flex items-center justify-end space-x-2">
                                        {/* --- NEW: QR Code Button --- */}
                                        <DialogTrigger asChild>
                                            <Button variant="ghost" size="icon" onClick={() => setSelectedLink(link)}>
                                                <QrCode className="h-5 w-5 text-slate-500" />
                                            </Button>
                                        </DialogTrigger>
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
                                </div>
                            ))}
                        </div>
                    ) : (
                        <div className="text-center py-12 border-2 border-dashed border-slate-300 dark:border-slate-700 rounded-lg">
                            <h2 className="text-xl font-semibold">No Links Yet</h2>
                            <p className="mt-2 text-slate-500">Create your first short link from the home page!</p>
                        </div>
                    )}
                </main>
            </div>
            {/* --- NEW: QR Code Dialog Content --- */}
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>QR Code</DialogTitle>
                </DialogHeader>
                {selectedLink && (
                    <div className="flex flex-col items-center justify-center p-4 space-y-4">
                        <div ref={qrCodeRef}>
                            <QRCodeCanvas
                                value={getFullShortUrl(selectedLink.short_code)}
                                size={256}
                                bgColor={"#ffffff"}
                                fgColor={"#000000"}
                                level={"L"}
                                includeMargin={true}
                            />
                        </div>
                        <p className="font-semibold text-blue-600 dark:text-blue-400">
                            {getFullShortUrl(selectedLink.short_code)}
                        </p>
                        <Button onClick={handleDownload}>
                            <Download className="mr-2 h-4 w-4" />
                            Download
                        </Button>
                    </div>
                )}
            </DialogContent>
        </Dialog>
    );
}