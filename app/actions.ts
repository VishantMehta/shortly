"use server";

import { createServerActionClient } from "@supabase/auth-helpers-nextjs";
import { revalidatePath } from "next/cache";
import { cookies } from "next/headers";

export async function createShortLink(formData: FormData) {
    const originalUrl = formData.get("url") as string;
    if (!originalUrl) {
        return { error: "URL is required." };
    }

    const supabase = createServerActionClient({ cookies });

    const {
        data: { user },
    } = await supabase.auth.getUser();

    const shortCode = Math.random().toString(36).substring(2, 8);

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
            return { error: "That short link is already taken. Please try again." };
        }
        return { error: "Could not create short link." };
    }

    revalidatePath("/");
    revalidatePath("/dashboard");

    const newShortUrl = `${process.env.NEXT_PUBLIC_BASE_URL || "http://localhost:3000"
        }/${data.short_code}`;

    return { success: newShortUrl };
}