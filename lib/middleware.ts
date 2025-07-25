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
        .select('original_url')
        .eq('short_code', shortCode)
        .single();

    if (error || !data) {
        return NextResponse.next();
    }

    return NextResponse.redirect(data.original_url);
}
export const config = {
    matcher: [
        /*
         * Match all request paths except for the ones starting with:
         * - api (API routes)
         * - _next/static (static files)
         * - _next/image (image optimization files)
         * - favicon.ico (favicon file)
         */
        '/((?!api|_next/static|_next/image|favicon.ico).*)',
    ],
}