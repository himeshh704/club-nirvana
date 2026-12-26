-- SQL Database Schema for THE LAST CALL — New Year Night (31 Dec 2026)
-- Single-Day Event Ticketing & Offline QR Check-In System (House of Chaos × Club Nirvana)

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 1. USERS TABLE
CREATE TABLE IF NOT EXISTS public.users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    phone TEXT NOT NULL,
    email TEXT,
    age INTEGER,
    gender TEXT CHECK (gender IN ('Male', 'Female', 'Couple', 'Other', 'General', 'Not Specified')),
    instagram TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_users_phone ON public.users(phone);

-- 2. TICKETS TABLE (Single-Day One-Time Entry)
CREATE TABLE IF NOT EXISTS public.tickets (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES public.users(id) ON DELETE CASCADE,
    ticket_type TEXT NOT NULL,
    table_number TEXT,
    qr_token TEXT NOT NULL UNIQUE,
    is_used BOOLEAN NOT NULL DEFAULT FALSE,
    used_at TIMESTAMPTZ,
    is_banned BOOLEAN NOT NULL DEFAULT FALSE,
    payment_status TEXT NOT NULL DEFAULT 'Approved' CHECK (payment_status IN ('Pending Verification', 'Approved', 'Rejected')),
    payment_method TEXT DEFAULT 'Cash / UPI',
    payment_ref TEXT,
    collected_by TEXT DEFAULT 'Super Admin',
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_tickets_qr_token ON public.tickets(qr_token);
CREATE INDEX IF NOT EXISTS idx_tickets_user_id ON public.tickets(user_id);
CREATE INDEX IF NOT EXISTS idx_tickets_payment_status ON public.tickets(payment_status);

-- 3. CHECKINS TABLE
CREATE TABLE IF NOT EXISTS public.checkins (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    ticket_id UUID NOT NULL REFERENCES public.tickets(id) ON DELETE CASCADE,
    scan_date TEXT NOT NULL DEFAULT '31 Dec 2026',
    scanner_device TEXT NOT NULL,
    gate TEXT NOT NULL,
    online_or_offline TEXT NOT NULL CHECK (online_or_offline IN ('online', 'offline')),
    timestamp TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_checkins_ticket_id ON public.checkins(ticket_id);
CREATE INDEX IF NOT EXISTS idx_checkins_timestamp ON public.checkins(timestamp);

-- 4. SYNC LOGS TABLE
CREATE TABLE IF NOT EXISTS public.sync_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    device TEXT NOT NULL,
    status TEXT NOT NULL,
    records_synced INTEGER NOT NULL DEFAULT 0,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 5. STAFF TABLE
CREATE TABLE IF NOT EXISTS public.staff (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    email TEXT NOT NULL UNIQUE,
    role TEXT NOT NULL CHECK (role IN ('Admin', 'Security')),
    access_code TEXT NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 6. EVENT BRANDING SETTINGS TABLE
CREATE TABLE IF NOT EXISTS public.event_settings (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title TEXT NOT NULL DEFAULT 'THE LAST CALL',
    subtitle TEXT NOT NULL DEFAULT 'NEW YEAR NIGHT • HOUSE OF CHAOS',
    date TEXT NOT NULL DEFAULT '31 DEC 2026',
    time TEXT NOT NULL DEFAULT '8:00 PM ONWARDS',
    venue TEXT NOT NULL DEFAULT 'CLUB NIRVANA',
    address TEXT NOT NULL DEFAULT 'Club Nirvana Premium Catering & Party Lawns, Opposite Nirali Dhani, Sidhnath Road, Chopasni Road, Jodhpur-342003, Rajasthan',
    accent_color TEXT NOT NULL DEFAULT 'red',
    lineup_artist TEXT DEFAULT 'THE LAST CALL',
    lineup_genre TEXT DEFAULT 'NEW YEAR NIGHT • LIVE DJ & MUSIC',
    support_artist TEXT DEFAULT 'HOUSE OF CHAOS',
    support_genre TEXT DEFAULT 'EVENTS • EXPERIENCES • MEMORIES',
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

INSERT INTO public.event_settings (id, title, subtitle, date, time, venue, address, accent_color, lineup_artist, lineup_genre, support_artist, support_genre)
VALUES (
    '00000000-0000-0000-0000-000000000001',
    'THE LAST CALL',
    'NEW YEAR NIGHT • HOUSE OF CHAOS',
    '31 DEC 2026',
    '8:00 PM ONWARDS',
    'CLUB NIRVANA',
    'Club Nirvana Premium Catering & Party Lawns, Opposite Nirali Dhani, Sidhnath Road, Chopasni Road, Jodhpur-342003, Rajasthan',
    'red',
    'THE LAST CALL',
    'NEW YEAR NIGHT • LIVE DJ & MUSIC',
    'HOUSE OF CHAOS',
    'EVENTS • EXPERIENCES • MEMORIES'
)
ON CONFLICT (id) DO UPDATE SET
    title = EXCLUDED.title,
    subtitle = EXCLUDED.subtitle,
    date = EXCLUDED.date,
    time = EXCLUDED.time,
    venue = EXCLUDED.venue,
    address = EXCLUDED.address,
    accent_color = EXCLUDED.accent_color,
    lineup_artist = EXCLUDED.lineup_artist,
    lineup_genre = EXCLUDED.lineup_genre,
    support_artist = EXCLUDED.support_artist,
    support_genre = EXCLUDED.support_genre;

-- Security RLS
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.tickets ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.checkins ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.sync_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.staff ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.event_settings ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow service_role full access to users" ON public.users USING (true) WITH CHECK (true);
CREATE POLICY "Allow service_role full access to tickets" ON public.tickets USING (true) WITH CHECK (true);
CREATE POLICY "Allow service_role full access to checkins" ON public.checkins USING (true) WITH CHECK (true);
CREATE POLICY "Allow service_role full access to sync_logs" ON public.sync_logs USING (true) WITH CHECK (true);
CREATE POLICY "Allow service_role full access to staff" ON public.staff USING (true) WITH CHECK (true);
CREATE POLICY "Allow public read access to event_settings" ON public.event_settings FOR SELECT USING (true);
CREATE POLICY "Allow service_role full access to event_settings" ON public.event_settings USING (true) WITH CHECK (true);
