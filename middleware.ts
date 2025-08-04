import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'
import { createClient } from '@supabase/supabase-js'

export async function middleware(request: NextRequest) {
    const supabase = createClient(
        process.env.NEXT_PUBLIC_SUPABASE_URL!,
        process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
    );

    const path = request.nextUrl.pathname;
    if (path.startsWith('/_next') || path.startsWith('/api') || path === '/') {
        return NextResponse.next();
    }

    const shortCode = path.substring(1);
    const { data, error } = await supabase
        .from('links')
        .select('id, original_url')
        .eq('short_code', shortCode)
        .single();

    if (error || !data) {
        return NextResponse.next();
    }

    supabase.from('clicks').insert({ link_id: data.id }).then();

    return NextResponse.redirect(data.original_url);
}

export const config = {
    matcher: [
        '/((?!api|_next/static|_next/image|favicon.ico).*)',
    ],
}