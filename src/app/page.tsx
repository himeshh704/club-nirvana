'use client';

import { Suspense, useState, useEffect } from 'react';
import { useSearchParams } from 'next/navigation';
import {
  Calendar,
  Clock,
  MapPin,
  Sparkles,
  Copy,
  Check,
  Phone,
  Share2,
  Ticket,
  ShieldCheck,
  Users
} from 'lucide-react';
import { motion } from 'framer-motion';
import QRCode from 'qrcode';
import { cleanPassCategory, getGroupDetails } from '@/lib/formatters';

export default function GuestPage() {
  return (
    <Suspense fallback={
      <div className="flex h-screen items-center justify-center bg-[#060203] text-white">
        <div className="relative text-center">
          <div className="h-14 w-14 animate-spin rounded-full border-4 border-red-600 border-t-transparent mx-auto"></div>
          <div className="mt-4 text-xs font-bold tracking-widest text-amber-400">LOADING THE LAST CALL...</div>
        </div>
      </div>
    }>
      <GuestPageContent />
    </Suspense>
  );
}

function GuestPageContent() {
  const searchParams = useSearchParams();
  const ticketToken = searchParams.get('ticket');

  const [qrUrl, setQrUrl] = useState<string>('');
  const [copied, setCopied] = useState(false);
  const [ticketData, setTicketData] = useState<any>(null);

  useEffect(() => {
    if (ticketToken) {
      QRCode.toDataURL(ticketToken, { width: 350, margin: 2, color: { dark: '#000000', light: '#ffffff' } })
        .then(url => setQrUrl(url))
        .catch(err => console.error('QR generation error:', err));

      try {
        const parts = ticketToken.split('.');
        if (parts.length === 3) {
          const payload = JSON.parse(atob(parts[1].replace(/-/g, '+').replace(/_/g, '/')));
          const cleanType = cleanPassCategory(payload.t) || 'Official Entry Pass';
          const groupDetails = getGroupDetails(cleanType, payload.gc, payload.tb);
          setTicketData({
            ticketId: payload.i,
            name: payload.n || 'Valued Guest',
            ticketType: cleanType,
            guestCount: groupDetails.count,
            groupName: groupDetails.groupName
          });
        }
      } catch (_) {}
    }
  }, [ticketToken]);

  const copyLink = () => {
    if (!ticketToken) return;
    const url = `${window.location.origin}/pass/${ticketToken}`;
    navigator.clipboard.writeText(url);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const shareWhatsApp = () => {
    if (!ticketToken) return;
    const name = ticketData?.name || 'Guest';
    const type = cleanPassCategory(ticketData?.ticketType) || 'Official Entry Pass';
    const url = `${window.location.origin}/pass/${ticketToken}`;
    const groupStr = (ticketData?.guestCount || 1) > 1
      ? `\n👥 Admits: *${ticketData.guestCount} Persons*`
      : '';
    const message = `Hey *${name}*! 🥂\n\nHere is your official Entry Pass for *THE LAST CALL — New Year Night* (by *House of Chaos*)!\n\n🎟️ Pass Category: *${type}*${groupStr}\n📅 Date: *31 DEC 2026*\n⏰ Time: *8:00 PM ONWARDS*\n📍 Venue: *Club Nirvana, Jodhpur*\n\nPass Link: ${url}`;
    window.open(`https://wa.me/?text=${encodeURIComponent(message)}`, '_blank');
  };

  // Fallback pass view if opened directly with ?ticket=
  if (ticketToken) {
    return (
      <div className="min-h-screen bg-[#060203] text-white selection:bg-red-600 selection:text-white pb-12">
        <div className="fixed inset-0 pointer-events-none z-0">
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[600px] h-[350px] bg-red-700/20 blur-[140px] rounded-full"></div>
          <div className="absolute bottom-0 right-0 w-[400px] h-[300px] bg-amber-600/15 blur-[120px] rounded-full"></div>
        </div>

        <div className="relative z-10 max-w-md mx-auto px-4 pt-8">
          <div className="text-center mb-5">
            <p className="text-[10px] font-bold tracking-[0.35em] text-amber-400/90 uppercase">HOUSE OF CHAOS</p>
            <h1 className="text-4xl font-black tracking-tight text-red-600 drop-shadow-[0_0_24px_rgba(220,38,38,0.45)] mt-1">
              THE LAST CALL
            </h1>
            <p className="text-[11px] font-bold text-amber-300 tracking-[0.3em] uppercase mt-1">NEW YEAR NIGHT • OFFICIAL PASS</p>
          </div>

          <motion.div
            initial={{ scale: 0.95, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="relative bg-gradient-to-b from-zinc-900/95 via-zinc-950 to-black border border-amber-500/35 rounded-3xl p-6 shadow-2xl backdrop-blur-xl overflow-hidden"
          >
            <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-red-700 via-amber-400 to-red-700"></div>

            <div className="flex items-center justify-between border-b border-zinc-800 pb-4 mb-4">
              <div>
                <div className="text-[10px] font-extrabold text-amber-400 uppercase tracking-wider">PASSHOLDER</div>
                <div className="text-2xl font-black text-white capitalize mt-0.5">{ticketData?.name || 'Valued Guest'}</div>
              </div>
              <div className="text-right">
                <span className="inline-block px-3 py-1 rounded-full text-[10px] font-black bg-red-600/20 text-red-400 border border-red-600/35 uppercase">
                  31 DEC 2026
                </span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 mb-5 bg-zinc-950/90 p-3.5 rounded-2xl border border-zinc-800/80">
              <div className="flex items-start gap-2">
                <Calendar className="w-4 h-4 text-red-500 mt-0.5 shrink-0" />
                <div>
                  <div className="text-[9px] font-bold text-zinc-400 uppercase">DATE</div>
                  <div className="text-xs font-black text-white">31 DEC 2026</div>
                </div>
              </div>

              <div className="flex items-start gap-2">
                <Clock className="w-4 h-4 text-amber-400 mt-0.5 shrink-0" />
                <div>
                  <div className="text-[9px] font-bold text-zinc-400 uppercase">TIMINGS</div>
                  <div className="text-xs font-black text-white">8:00 PM ONWARDS</div>
                </div>
              </div>

              <div className="flex items-start gap-2 col-span-2 mt-1">
                <MapPin className="w-4 h-4 text-red-400 mt-0.5 shrink-0" />
                <div>
                  <div className="text-[9px] font-bold text-zinc-400 uppercase">VENUE</div>
                  <div className="text-xs font-black text-white">Club Nirvana, Opposite Nirali Dhani, Sidhnath Road, Chopasni Road, Jodhpur</div>
                </div>
              </div>
            </div>

            <div className="bg-white p-4 rounded-2xl text-center shadow-xl border border-amber-500/20 mb-4">
              {qrUrl ? (
                /* eslint-disable-next-line @next/next/no-img-element */
                <img src={qrUrl} alt="Gate Pass QR" className="w-60 h-60 mx-auto rounded-lg" />
              ) : (
                <div className="w-60 h-60 mx-auto flex items-center justify-center bg-zinc-100 rounded-lg text-zinc-500 text-xs">
                  Generating QR Pass...
                </div>
              )}
              <div className="mt-2 text-[10px] font-black tracking-widest text-zinc-800 uppercase">
                SHOW THIS QR CODE AT ENTRANCE GATE
              </div>
            </div>

            <div className="text-center text-[10px] text-zinc-400 font-mono tracking-widest">
              PASS CATEGORY: {cleanPassCategory(ticketData?.ticketType) || 'Official Entry Pass'}
            </div>
          </motion.div>

          <div className="grid grid-cols-2 gap-3 mt-5">
            <button
              onClick={shareWhatsApp}
              className="flex items-center justify-center gap-2 py-3 px-4 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white font-black text-xs shadow-lg transition"
            >
              <Share2 className="w-4 h-4" />
              WhatsApp Share
            </button>

            <button
              onClick={copyLink}
              className="flex items-center justify-center gap-2 py-3 px-4 rounded-2xl bg-zinc-800 hover:bg-zinc-700 text-white font-black text-xs border border-zinc-700 transition"
            >
              {copied ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
              {copied ? 'Link Copied!' : 'Copy Pass Link'}
            </button>
          </div>
        </div>
      </div>
    );
  }

  // PUBLIC EVENT INFO & OFFICIAL PRICING PORTAL
  return (
    <div className="min-h-screen bg-[#060203] text-white selection:bg-red-600 selection:text-white pb-20">
      <div className="fixed inset-0 pointer-events-none z-0">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[750px] h-[380px] bg-red-700/20 blur-[160px] rounded-full"></div>
        <div className="absolute bottom-0 right-0 w-[500px] h-[350px] bg-amber-600/15 blur-[140px] rounded-full"></div>
      </div>

      <header className="relative z-10 border-b border-amber-500/15 backdrop-blur-xl bg-black/60 sticky top-0">
        <div className="max-w-xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/madsphere_logo.png" alt="MadSphere Logo" className="h-5 object-contain" />
            <span className="text-[10px] tracking-[0.25em] font-semibold text-zinc-400 uppercase pt-0.5">THE LAST CALL</span>
          </div>

          <span className="text-[10px] font-bold tracking-widest px-2.5 py-1 rounded-full bg-amber-500/15 text-amber-300 border border-amber-500/30 uppercase">
            HOUSE OF CHAOS
          </span>
        </div>
      </header>

      <main className="relative z-10 max-w-md mx-auto px-4 pt-8">
        {/* Hero Title */}
        <div className="text-center mb-6 space-y-2">
          <p className="text-[10px] font-bold tracking-[0.4em] text-amber-400 uppercase">
            EVENTS • EXPERIENCES • MEMORIES
          </p>
          <h1 className="text-5xl font-black tracking-tight text-red-600 drop-shadow-[0_0_30px_rgba(220,38,38,0.5)] leading-none">
            THE LAST CALL
          </h1>
          <div className="flex items-center justify-center gap-3 pt-1">
            <span className="h-px w-8 bg-amber-500/50"></span>
            <span className="text-xs font-extrabold tracking-[0.3em] text-amber-200 uppercase">NEW YEAR NIGHT</span>
            <span className="h-px w-8 bg-amber-500/50"></span>
          </div>
          <div className="pt-2">
            <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-[11px] font-black tracking-widest bg-red-600/20 border border-red-500/35 text-red-300 uppercase">
              <Sparkles className="w-3.5 h-3.5 text-amber-400" />
              31 DEC 2026 • 8 PM ONWARDS • CLUB NIRVANA
            </span>
          </div>
        </div>

        {/* Event Info & Pricing Card */}
        <div className="bg-zinc-950/90 border border-amber-500/25 rounded-3xl p-6 shadow-2xl backdrop-blur-xl space-y-5">
          {/* Entry Passes */}
          <div className="rounded-2xl bg-black/70 p-4 border border-amber-500/20 space-y-3">
            <div className="text-xs font-black text-amber-400 uppercase tracking-wider flex items-center gap-1.5">
              <Ticket className="w-4 h-4 text-amber-400" />
              ENTRY PASSES
            </div>

            <div className="space-y-2.5">
              <div className="flex items-center justify-between bg-zinc-900/80 p-3 rounded-xl border border-zinc-800">
                <div>
                  <div className="text-sm font-black text-white uppercase">Stag Entry</div>
                  <div className="text-[10px] text-zinc-400">₹700 food &amp; drinks + ₹300 entry fee</div>
                </div>
                <div className="text-lg font-black text-amber-300">₹1,000</div>
              </div>

              <div className="flex items-center justify-between bg-red-950/40 p-3 rounded-xl border border-red-500/35">
                <div>
                  <div className="text-sm font-black text-white uppercase">Couple Entry</div>
                  <div className="text-[10px] text-red-200/80">₹1,500 food &amp; drinks + ₹500 entry fee</div>
                </div>
                <div className="text-lg font-black text-amber-300">₹2,000</div>
              </div>

              <div className="flex items-center justify-between bg-zinc-900/80 p-3 rounded-xl border border-zinc-800">
                <div>
                  <div className="text-sm font-black text-white uppercase">Ladies Entry</div>
                  <div className="text-[10px] text-zinc-400">Full ₹700 redeemable on food &amp; drinks</div>
                </div>
                <div className="text-lg font-black text-amber-300">₹700</div>
              </div>
            </div>
          </div>

          {/* Table Booking */}
          <div className="rounded-2xl bg-black/70 p-4 border border-red-500/25 space-y-3">
            <div className="text-xs font-black text-red-400 uppercase tracking-wider flex items-center gap-1.5">
              <Users className="w-4 h-4 text-red-400" />
              TABLE BOOKING (FULL COVER)
            </div>
            <div className="grid grid-cols-2 gap-3 text-center">
              <div className="bg-zinc-900/80 p-3.5 rounded-xl border border-amber-500/30">
                <div className="text-[10px] text-zinc-400 font-bold uppercase">Table for 6 Persons</div>
                <div className="text-xl font-black text-amber-300 mt-1">₹8,000</div>
                <div className="text-[9px] text-emerald-400 font-bold uppercase tracking-wider mt-0.5">Full Cover</div>
              </div>
              <div className="bg-zinc-900/80 p-3.5 rounded-xl border border-amber-500/30">
                <div className="text-[10px] text-zinc-400 font-bold uppercase">Table for 9 Persons</div>
                <div className="text-xl font-black text-amber-300 mt-1">₹13,000</div>
                <div className="text-[9px] text-emerald-400 font-bold uppercase tracking-wider mt-0.5">Full Cover</div>
              </div>
            </div>
          </div>

          {/* Venue & Contact */}
          <div className="rounded-2xl bg-zinc-950 border border-zinc-800/90 p-4 space-y-3 text-xs">
            <div className="flex items-start gap-2.5">
              <MapPin className="w-4 h-4 text-red-500 mt-0.5 shrink-0" />
              <div>
                <div className="text-[10px] font-bold text-amber-400 uppercase tracking-wider">Venue</div>
                <div className="text-zinc-200 font-semibold leading-snug">
                  Club Nirvana Premium Catering &amp; Party Lawns, Opposite Nirali Dhani, Sidhnath Road, Chopasni Road, Jodhpur-342003, Rajasthan
                </div>
              </div>
            </div>
            <div className="flex items-start gap-2.5 border-t border-zinc-800/80 pt-3">
              <Phone className="w-4 h-4 text-amber-400 mt-0.5 shrink-0" />
              <div>
                <div className="text-[10px] font-bold text-amber-400 uppercase tracking-wider">Contact for Passes &amp; Info</div>
                <div className="flex flex-wrap gap-x-4 gap-y-1 mt-0.5 font-bold text-white">
                  <a href="tel:+917023438522" className="hover:text-amber-300 transition">+91 70234 38522</a>
                  <a href="tel:+919636420829" className="hover:text-amber-300 transition">+91 96364 20829</a>
                </div>
              </div>
            </div>
          </div>

          {/* Secure Access Notice */}
          <div className="rounded-2xl bg-red-950/25 border border-red-500/25 p-4 text-center space-y-1.5">
            <ShieldCheck className="w-5 h-5 text-amber-400 mx-auto" />
            <div className="text-xs font-black text-white uppercase tracking-wider">OFFICIAL ORGANIZER PASS ISSUANCE</div>
            <p className="text-[11px] text-zinc-400 leading-relaxed">
              Passes are issued directly by official <strong className="text-zinc-200">House of Chaos</strong> organizers via WhatsApp. Already received your pass link? Open it to view your live QR code for entry on 31 Dec 2026.
            </p>
          </div>
        </div>
      </main>
    </div>
  );
}
