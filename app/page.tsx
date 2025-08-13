"use client";

import { useState, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { AnimatePresence, motion, Variants } from "framer-motion";
import { Link as LinkIcon, Copy, Check, Settings2 } from "lucide-react";
import { createShortLink } from "./actions";
import { toast } from "sonner";
import { Header } from "@/components/header";

const containerVariants: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.2,
    },
  },
};

const itemVariants: Variants = {
  hidden: { y: 20, opacity: 0 },
  visible: {
    y: 0,
    opacity: 1,
    transition: {
      duration: 0.5,
      ease: "easeOut",
    },
  },
};

export default function HomePage() {
  const [shortUrl, setShortUrl] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isCopied, setIsCopied] = useState(false);
  const formRef = useRef<HTMLFormElement>(null);
  const [showAdvanced, setShowAdvanced] = useState(false);

  const handleShorten = async (formData: FormData) => {
    const url = formData.get("url") as string;
    if (!url) {
      toast.error("Please enter a URL to shorten.");
      return;
    }
    setIsLoading(true);
    setShortUrl("");
    const result = await createShortLink(formData);
    setIsLoading(false);
    if (result.error) {
      toast.error(result.error);
    } else if (result.success) {
      setShortUrl(result.success);
      toast.success("Link shortened successfully!");
      formRef.current?.reset();
      setShowAdvanced(false);
    }
  };

  const handleCopy = () => {
    if (!shortUrl) return;
    navigator.clipboard.writeText(shortUrl);
    setIsCopied(true);
    toast.info("Copied to clipboard!");
    setTimeout(() => setIsCopied(false), 2000);
  };

  return (
    <div className="relative flex flex-col items-center justify-center min-h-screen">
      <Header />

      <motion.main
        variants={containerVariants}
        initial="hidden"
        animate="visible"
        className="z-10 flex flex-col items-center text-center px-4"
      >
        <motion.h1
          variants={itemVariants}
          className="text-4xl md:text-6xl font-extrabold tracking-tight text-gray-900 dark:text-white"
        >
          Shorten Your Links, <br />{" "}
          <span className="text-slate-600 dark:text-slate-400">
            Expand Your Reach
          </span>
          .
        </motion.h1>
        <motion.p
          variants={itemVariants}
          className="mt-4 max-w-2xl text-lg text-gray-600 dark:text-gray-400"
        >
          Create short, memorable links in seconds. Track every click and
          understand your audience better than ever before.
        </motion.p>

        <motion.form
          ref={formRef}
          variants={itemVariants}
          action={handleShorten}
          className="mt-10 w-full max-w-xl space-y-4"
        >
          <div className="flex items-center space-x-2">
            <Input
              type="url"
              name="url"
              placeholder="Enter your long URL here..."
              className="h-12 text-lg"
              disabled={isLoading}
              required
            />
            <Button size="lg" type="submit" disabled={isLoading}>
              {isLoading ? "..." : "Shorten"}
            </Button>
          </div>

          <div className="text-left">
            <Button
              type="button"
              variant="link"
              className="text-slate-500"
              onClick={() => setShowAdvanced(!showAdvanced)}
            >
              <Settings2 className="h-4 w-4 mr-2" />
              Advanced options
            </Button>
          </div>

          <AnimatePresence>
            {showAdvanced && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                className="relative flex items-center"
              >
                <span className="absolute left-3 text-slate-400 text-sm md:text-base">
                  shortly.com/
                </span>
                <Input
                  type="text"
                  name="customSlug"
                  placeholder="your-custom-slug"
                  className="h-12 pl-28 md:pl-32"
                  disabled={isLoading}
                />
              </motion.div>
            )}
          </AnimatePresence>
        </motion.form>

        <AnimatePresence>
          {shortUrl && (
            <motion.div
              initial={{ opacity: 0, y: 20, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -20, scale: 0.95 }}
              transition={{ duration: 0.3, ease: "easeOut" }}
              className="group relative mt-8 w-full max-w-xl overflow-hidden rounded-lg"
            >
              <div
                className="flex items-center justify-between p-4 bg-white/60 dark:bg-slate-800/30
                           backdrop-blur-lg border border-slate-200/80 dark:border-slate-700
                           dark:shadow-[0_0_2px_#fff,inset_0_0_2px_#fff,0_0_5px_#08f,0_0_15px_#08f,0_0_30px_#08f]"
              >
                <div
                  className="absolute top-0 -inset-full h-full w-1/2 z-5 block transform -skew-x-12 
                             bg-gradient-to-r from-transparent to-white/40 
                             group-hover:animate-shine dark:hidden"
                />
                <div className="flex items-center space-x-2 z-10">
                  <LinkIcon className="h-5 w-5 text-slate-500 dark:text-slate-400" />
                  <a
                    href={shortUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-semibold text-blue-600 dark:text-blue-400 hover:underline"
                  >
                    {shortUrl}
                  </a>
                </div>
                <div className="z-10">
                  <Button variant="ghost" size="icon" onClick={handleCopy}>
                    {isCopied ? (
                      <Check className="h-5 w-5 text-green-500" />
                    ) : (
                      <Copy className="h-5 w-5 text-slate-500 dark:text-slate-400" />
                    )}
                  </Button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.main>
    </div>
  );
}