import { createServerClient } from '@supabase/ssr'
import { cookies } from 'next/headers'
import { NextResponse } from 'next/server'

export async function GET(
    request: Request,
    context: { params: Promise<{ shortCode: string }> }
) {
    const { shortCode } = await context.params;
    const cookieStore = await cookies();

    const supabase = createServerClient(
        process.env.NEXT_PUBLIC_SUPABASE_URL!,
        process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
        {
            cookies: {
                get(name: string) {
                    return cookieStore.get(name)?.value;
                },
                set(name: string, value: string, options) {
                    cookieStore.set({ name, value, ...options });
                },
                remove(name: string, options) {
                    cookieStore.set({ name, value: '', ...options });
                },
            },
        }
    );
    const { data: linkData, error } = await supabase
        .from('links')
        .select('id, original_url')
        .eq('short_code', shortCode)
        .single();

    if (error) {
        console.error('Error fetching link:', error);
    }

    if (linkData?.original_url) {
        const { error: insertError } = await supabase
            .from('clicks')
            .insert({ link_id: linkData.id });

        if (insertError) {
            console.error('Error logging click:', insertError);
        }
        return NextResponse.redirect(linkData.original_url);
    }

    return NextResponse.redirect(new URL('/', request.url));
}
