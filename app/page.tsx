import { ThemeToggle } from "@/components/theme-toggle";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export default function HomePage() {
  return (
    <div className="relative flex flex-col items-center justify-center min-h-screen overflow-hidden">
      {/* Background Gradient */}
      <div className="absolute inset-0 z-0 bg-white dark:bg-slate-950">
        <div className="absolute bottom-0 left-0 right-0 top-0 bg-[linear-gradient(to_right,#4f4f4f2e_1px,transparent_1px),linear-gradient(to_bottom,#4f4f4f2e_1px,transparent_1px)] bg-[size:14px_24px] [mask-image:radial-gradient(ellipse_80%_50%_at_50%_0%,#000_70%,transparent_100%)]"></div>
      </div>

      <div className="absolute top-4 right-4">
        <ThemeToggle />
      </div>

      <main className="z-10 flex flex-col items-center text-center px-4">
        <h1 className="text-4xl md:text-6xl font-extrabold tracking-tight text-gray-900 dark:text-white">
          Shorten Your Links, <span className="text-blue-600 dark:text-blue-400">Expand Your Reach</span>.
        </h1>
        <p className="mt-4 max-w-2xl text-lg text-gray-600 dark:text-gray-400">
          Create short, memorable links in seconds. Track every click and understand your audience better than ever before.
        </p>

        <div className="mt-10 w-full max-w-xl flex items-center space-x-2">
          <Input type="url" placeholder="Enter your long URL here..." className="h-12 text-lg" />
          <Button size="lg">Shorten</Button>
        </div>
      </main>
    </div>
  );
}