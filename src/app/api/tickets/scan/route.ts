import { NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabaseAdmin';
import { verifyQRToken } from '@/lib/qrCrypto';
import { cleanPassCategory, getGroupDetails } from '@/lib/formatters';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { qrToken, gate, scannerDevice, scanDate } = body;

    if (!qrToken) {
      return NextResponse.json({ error: 'Missing qrToken' }, { status: 400 });
    }

    const deviceName = scannerDevice || 'Gate Mobile App';
    const gateName = gate || 'Main Entry Gate';
    const activeScanDate = scanDate || '31 Dec 2026';

    // 0. Clean input token if scanner captured full URL
    let rawToken = String(qrToken).trim();
    if (rawToken.includes('ticket=')) {
      const match = rawToken.match(/ticket=([^&]+)/);
      if (match && match[1]) {
        rawToken = decodeURIComponent(match[1]);
      }
    } else if (rawToken.includes('/pass/')) {
      const parts = rawToken.split('/pass/');
      if (parts[1]) {
        rawToken = decodeURIComponent(parts[1].split('?')[0].split('#')[0]);
      }
    }

    // 1. Cryptographically verify QR token signature
    let payload: any = null;
    let ticketId: string | null = null;
    let payloadName: string | null = null;
    let payloadTicketType: string | null = null;
    let payloadGuestCount: number | undefined = undefined;
    let payloadTable: string | undefined = undefined;

    try {
      payload = verifyQRToken(rawToken);
      ticketId = payload.i;
      payloadName = payload.n;
      payloadTicketType = payload.t;
      payloadGuestCount = payload.gc;
      payloadTable = payload.tb;
    } catch (err) {
      console.warn('QR verification signature mismatch, checking DB fallback:', err);
    }

    // 2. Fetch live ticket state from database
    let ticket: any = null;
    try {
      if (ticketId) {
        const res = await supabaseAdmin
          .from('tickets')
          .select('id, ticket_type, is_used, used_at, is_banned, users(name)')
          .eq('id', ticketId)
          .maybeSingle();
        ticket = res.data;
      } else {
        const res = await supabaseAdmin
          .from('tickets')
          .select('id, ticket_type, is_used, used_at, is_banned, users(name)')
          .or(`id.eq.${rawToken},qr_token.eq.${rawToken}`)
          .maybeSingle();
        ticket = res.data;
        if (ticket) ticketId = ticket.id;
      }
    } catch (dbEx) {
      console.warn('DB query exception during scan check:', dbEx);
    }

    if (!payload && !ticket) {
      return NextResponse.json({
        status: 'invalid',
        message: 'Invalid Pass! Cryptographic signature mismatch. Counterfeit or fake ticket.'
      });
    }

    const name = payloadName || ticket?.users?.name || 'Guest';
    const ticketType = cleanPassCategory(ticket?.ticket_type || payloadTicketType || 'Official Entry Pass');
    const groupDetails = getGroupDetails(ticketType, payloadGuestCount, payloadTable);

    // 3. Blacklist check
    if (ticket && ticket.is_banned) {
      return NextResponse.json({
        status: 'banned',
        guestName: name,
        ticketType,
        guestCount: groupDetails.count,
        groupName: groupDetails.groupName,
        isGroup: groupDetails.isGroup,
        message: 'Guest has been blacklisted. Entry denied by Security.'
      });
    }

    // 4. Single-day one-time entry duplicate check
    if (ticket?.is_used) {
      const scannedTime = ticket.used_at || '';
      const timeLabel = scannedTime
        ? new Date(scannedTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        : 'earlier';
      return NextResponse.json({
        status: 'already_used',
        guestName: name,
        ticketType,
        guestCount: groupDetails.count,
        groupName: groupDetails.groupName,
        isGroup: groupDetails.isGroup,
        usedAt: scannedTime,
        message: `Already checked in at ${timeLabel}. Duplicate entry blocked.`
      });
    }

    // 5. Execute atomic check-in update
    const now = new Date().toISOString();
    try {
      const { data: updatedRows } = await supabaseAdmin
        .from('tickets')
        .update({
          is_used: true,
          used_at: now
        })
        .eq('id', ticketId)
        .eq('is_used', false)
        .select('id');

      if (ticket && (!updatedRows || updatedRows.length === 0)) {
        return NextResponse.json({
          status: 'already_used',
          guestName: name,
          ticketType,
          guestCount: groupDetails.count,
          groupName: groupDetails.groupName,
          isGroup: groupDetails.isGroup,
          usedAt: now,
          message: 'Pass was just scanned at another gate. Duplicate entry blocked.'
        });
      }

      // Log checkin record
      await supabaseAdmin
        .from('checkins')
        .insert({
          ticket_id: ticketId,
          scan_date: activeScanDate,
          gate: gateName,
          scanner_device: deviceName,
          online_or_offline: 'online',
          timestamp: now
        });

    } catch (updateEx) {
      console.warn('DB update exception during scan, payload cryptographically verified:', updateEx);
    }

    return NextResponse.json({
      status: 'valid',
      guestName: name,
      ticketType,
      guestCount: groupDetails.count,
      groupName: groupDetails.groupName,
      isGroup: groupDetails.isGroup,
      scanDate: activeScanDate,
      entryTime: now,
      message: groupDetails.isGroup
        ? `Admit exactly ${groupDetails.count} Persons. Welcome to THE LAST CALL!`
        : 'Welcome to THE LAST CALL — New Year Night! Entry Granted.'
    });

  } catch (error) {
    console.error('Error in scan ticket API:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
