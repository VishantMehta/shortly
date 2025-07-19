// components/animated-background.tsx
"use client";

import { useTheme } from "next-themes";
import { motion } from "framer-motion";

export function AnimatedBackground() {
    const { theme } = useTheme();

    return (
        <div className="fixed left-0 top-0 -z-10 h-full w-full">
            <div className="relative h-full w-full bg-white dark:bg-slate-950">
                {/* Light Mode Blobs */}
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: theme === "light" ? 1 : 0 }}
                    transition={{ duration: 1 }}
                    className="absolute bottom-0 left-[-20%] right-0 top-[-10%] h-[500px] w-[500px] rounded-full bg-[radial-gradient(circle_farthest-side,rgba(192,132,252,0.3),rgba(255,255,255,0))]"
                />
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: theme === "light" ? 1 : 0 }}
                    transition={{ duration: 1 }}
                    className="absolute bottom-0 right-[-20%] top-[-10%] h-[500px] w-[500px] rounded-full bg-[radial-gradient(circle_farthest-side,rgba(147,197,253,0.3),rgba(255,255,255,0))]"
                />

                {/* Dark Mode Blobs */}
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: theme === "dark" ? 1 : 0 }}
                    transition={{ duration: 1 }}
                    className="absolute bottom-0 left-[-20%] right-0 top-[-10%] h-[500px] w-[500px] rounded-full bg-[radial-gradient(circle_farthest-side,rgba(124,58,237,0.4),rgba(255,255,255,0))]"
                />
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: theme === "dark" ? 1 : 0 }}
                    transition={{ duration: 1 }}
                    className="absolute bottom-0 right-[-20%] top-[-10%] h-[500px] w-[500px] rounded-full bg-[radial-gradient(circle_farthest-side,rgba(37,99,235,0.4),rgba(255,255,255,0))]"
                />
            </div>
        </div>
    );
}