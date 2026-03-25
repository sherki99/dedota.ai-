// ============================================
// Cron Job: Ristrutturazione Reminder - DEDOTTO.ai
// Scheduled: Yearly in January at 10:00 CET
// ============================================

import { type NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { sendReminderRistrutturazione } from '@/lib/email';
import type { Detrazione } from '@/types';

// Vercel Cron configuration
export const dynamic = 'force-dynamic';
export const maxDuration = 300; // 5 minutes max

// Keywords that identify ristrutturazione detrazioni
const RISTRUTTURAZIONE_KEYWORDS = [
  'ristruttur',
  'bonifico',
  'edil',
  'lavori',
  '50%',
  '36%',
  'bonus casa',
];

// ============================================
// CRON HANDLER
// ============================================

export async function GET(request: NextRequest) {
  console.log('[CRON] Ristrutturazione Reminder job started');

  // Verify cron secret (Vercel sends this header)
  const authHeader = request.headers.get('authorization');
  const cronSecret = process.env.CRON_SECRET;

  // SECURITY: Cron authentication is mandatory
  if (!cronSecret) {
    console.error('[CRON] CRON_SECRET not configured - rejecting request');
    return NextResponse.json(
      { error: 'Server misconfiguration: CRON_SECRET required' },
      { status: 503 }
    );
  }

  if (authHeader !== `Bearer ${cronSecret}`) {
    console.error('[CRON] Unauthorized cron request');
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  // Check if we're in January (annual reminder)
  const now = new Date();
  const month = now.getMonth(); // 0-indexed: 0 = January

  if (month !== 0) {
    console.log('[CRON] Not January, skipping annual reminder');
    return NextResponse.json({
      success: true,
      message: 'Not January - annual reminder only runs in January',
      sent: 0,
    });
  }

  const currentYear = now.getFullYear();

  try {
    // Get users with:
    // 1. reminderOptIn = true
    // 2. At least one paid scan with ristrutturazione detrazione
    const usersWithRistrutturazione = await prisma.user.findMany({
      where: {
        reminderOptIn: true,
        scans: {
          some: {
            paymentStatus: 'completed',
          },
        },
      },
      include: {
        scans: {
          where: {
            paymentStatus: 'completed',
          },
          orderBy: {
            createdAt: 'desc',
          },
        },
      },
    });

    console.log(`[CRON] Checking ${usersWithRistrutturazione.length} users for ristrutturazione`);

    let sentCount = 0;
    let errorCount = 0;

    for (const user of usersWithRistrutturazione) {
      try {
        // Find ristrutturazione detrazioni
        let ristrutturazione: Detrazione | null = null;

        for (const scan of user.scans) {
          const detrazioni = scan.detrazioni as unknown as Detrazione[];
          if (!Array.isArray(detrazioni)) continue;

          for (const d of detrazioni) {
            const isRistrutturazione = RISTRUTTURAZIONE_KEYWORDS.some(keyword =>
              d.detrazione.toLowerCase().includes(keyword) ||
              d.note?.toLowerCase().includes(keyword) ||
              d.motivo?.toLowerCase().includes(keyword)
            );

            if (isRistrutturazione) {
              ristrutturazione = d;
              break;
            }
          }

          if (ristrutturazione) break;
        }

        if (!ristrutturazione) {
          // No ristrutturazione found for this user
          continue;
        }

        // Send reminder
        const sent = await sendReminderRistrutturazione(
          user.email,
          ristrutturazione,
          currentYear,
          user.email.split('@')[0]
        );

        if (sent) {
          sentCount++;
          console.log(`[CRON] Ristrutturazione reminder sent to ${user.email}`);
        } else {
          errorCount++;
        }

        // Rate limiting: wait 100ms between emails
        await new Promise(resolve => setTimeout(resolve, 100));

      } catch (error) {
        console.error(`[CRON] Error sending to ${user.email}:`, error);
        errorCount++;
      }
    }

    console.log(`[CRON] Ristrutturazione job completed: ${sentCount} sent, ${errorCount} errors`);

    return NextResponse.json({
      success: true,
      message: 'Ristrutturazione reminders sent',
      sent: sentCount,
      errors: errorCount,
      total: usersWithRistrutturazione.length,
    });

  } catch (error) {
    console.error('[CRON] Ristrutturazione Reminder job failed:', error);
    return NextResponse.json({
      success: false,
      error: 'Cron job failed',
    }, { status: 500 });
  }
}
