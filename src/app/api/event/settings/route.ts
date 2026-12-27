import { NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabaseAdmin';

export const dynamic = 'force-dynamic';

const DEFAULT_SETTINGS = {
  id: '00000000-0000-0000-0000-000000000001',
  title: 'THE LAST CALL',
  subtitle: 'NEW YEAR NIGHT • HOUSE OF CHAOS',
  date: '31 DEC 2026',
  time: '8:00 PM ONWARDS',
  venue: 'CLUB NIRVANA',
  address: 'Club Nirvana Premium Catering & Party Lawns, Opposite Nirali Dhani, Sidhnath Road, Chopasni Road, Jodhpur-342003, Rajasthan',
  accent_color: 'gold',
  lineup_artist: 'THE LAST CALL',
  lineup_genre: 'NEW YEAR NIGHT • LIVE DJ & MUSIC',
  support_artist: 'HOUSE OF CHAOS',
  support_genre: 'EVENTS • EXPERIENCES • MEMORIES'
};

export async function GET() {
  try {
    const { data, error } = await supabaseAdmin
      .from('event_settings')
      .select('*')
      .eq('id', DEFAULT_SETTINGS.id)
      .maybeSingle();

    if (error || !data) {
      return NextResponse.json(DEFAULT_SETTINGS);
    }

    return NextResponse.json({
      ...DEFAULT_SETTINGS,
      ...data
    });
  } catch (err) {
    console.error('Error fetching event settings:', err);
    return NextResponse.json(DEFAULT_SETTINGS);
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { 
      title, subtitle, date, time, venue, address, accent_color,
      lineup_artist, lineup_genre, support_artist, support_genre 
    } = body;

    if (!title || !venue || !accent_color) {
      return NextResponse.json({ error: 'Missing required branding fields' }, { status: 400 });
    }

    const validColors = ['gold', 'pink', 'purple', 'emerald', 'blue', 'red'];
    if (!validColors.includes(accent_color)) {
      return NextResponse.json({ error: 'Invalid accent color selected' }, { status: 400 });
    }

    const authHeader = request.headers.get('Authorization');
    if (authHeader !== 'admin098' && authHeader !== 'admin8824') {
      return NextResponse.json({ error: 'Unauthorized credentials' }, { status: 401 });
    }

    const { data, error } = await supabaseAdmin
      .from('event_settings')
      .upsert({
        id: DEFAULT_SETTINGS.id,
        title,
        subtitle: subtitle || DEFAULT_SETTINGS.subtitle,
        date: date || DEFAULT_SETTINGS.date,
        time: time || DEFAULT_SETTINGS.time,
        venue,
        address: address || DEFAULT_SETTINGS.address,
        accent_color,
        lineup_artist: lineup_artist || DEFAULT_SETTINGS.lineup_artist,
        lineup_genre: lineup_genre || DEFAULT_SETTINGS.lineup_genre,
        support_artist: support_artist || DEFAULT_SETTINGS.support_artist,
        support_genre: support_genre || DEFAULT_SETTINGS.support_genre
      })
      .select('*')
      .single();

    if (error) {
      console.error('Failed to update event settings:', error);
      return NextResponse.json({ error: 'Database update failed' }, { status: 500 });
    }

    return NextResponse.json({ success: true, settings: data });
  } catch (err) {
    console.error('Error saving event settings:', err);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
