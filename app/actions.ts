"use server";

import { createServerClient, type CookieOptions } from "@supabase/ssr";
import { revalidatePath } from "next/cache";
import { cookies } from "next/headers";

export async function createShortLink(formData: FormData) {
    const originalUrl = formData.get("url") as string;
    const customSlug = formData.get("customSlug") as string;

    if (!originalUrl) {
        return { error: "URL is required." };
    }

    const cookieStore = await cookies();
    const supabase = createServerClient(
        process.env.NEXT_PUBLIC_SUPABASE_URL!,
        process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
        {
            cookies: {
                get(name: string) {
                    return cookieStore.get(name)?.value;
                },
                set(name: string, value: string, options: CookieOptions) {
                    cookieStore.set({ name, value, ...options });
                },
                remove(name: string, options: CookieOptions) {
                    cookieStore.set({ name, value: "", ...options });
                },
            },
        }
    );

    const {
        data: { user },
    } = await supabase.auth.getUser();

    const shortCode = customSlug || Math.random().toString(36).substring(2, 8);

    const { data, error } = await supabase
        .from("links")
        .insert([
            {
                original_url: originalUrl,
                short_code: shortCode,
                user_id: user?.id,
            },
        ])
        .select()
        .single();

    if (error) {
        console.error("Supabase error:", error);
        if (error.code === "23505") {
            return { error: `The slug "${shortCode}" is already in use.` };
        }
        return { error: "Could not create short link." };
    }

    revalidatePath("/");
    revalidatePath("/dashboard");

    const newShortUrl = `${process.env.NEXT_PUBLIC_BASE_URL || "http://localhost:3000"
        }/${data.short_code}`;

    return { success: newShortUrl };
}