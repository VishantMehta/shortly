"use server";

import { supabase } from "@/lib/supabase";
import { revalidatePath } from "next/cache";

export async function createShortLink(formData: FormData) {
    const originalUrl = formData.get("url") as string;

    if (!originalUrl) {
        return { error: "URL is required." };
    }
    const shortCode = Math.random().toString(36).substring(2, 8);

    const { data, error } = await supabase
        .from("links")
        .insert([{ original_url: originalUrl, short_code: shortCode }])
        .select()
        .single();

    if (error) {
        console.error("Supabase error:", error);
        return { error: "Could not create short link. Please try again." };
    }

    revalidatePath("/");

    const newShortUrl = `${process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000'}/${data.short_code}`;

    return { success: newShortUrl };
}