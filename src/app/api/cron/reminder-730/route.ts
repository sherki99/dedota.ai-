// ============================================
// Cron Job: 730 Reminder - DEDOTTO.ai
// Scheduled: Daily in April-June at 10:00 CET
// ============================================

import { type NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { sendReminder730 } from '@/lib/email';
import type { Detrazione } from '@/types';

// Vercel Cron configuration
export const dynamic = 'force-dynamic';
export const maxDuration = 300; // 5 minutes max

// ============================================
// CRON HANDLER
// ============================================

export async function GET(request: NextRequest) {
  console.log('[CRON] 730 Reminder job started');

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

  // Check if we're in the reminder period (April 1 - June 30)
  const now = new Date();
  const month = now.getMonth(); // 0-indexed: 3 = April, 4 = May, 5 = June

  if (month < 3 || month > 5) {
    console.log('[CRON] Outside reminder period (April-June), skipping');
    return NextResponse.json({
      success: true,
      message: 'Outside reminder period',
      sent: 0,
    });
  }

  try {
    // Get users with:
    // 1. reminderOptIn = true
    // 2. At least one paid scan
    // 3. Haven't received a 730 reminder in the last 30 days
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    const usersToRemind = await prisma.user.findMany({
      where: {
        reminderOptIn: true,
        scans: {
          some: {
            paymentStatus: 'completed',
          },
        },
        // Check last reminder (stored in metadata or separate field)
        // For now, we'll send to all eligible users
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

    console.log(`[CRON] Found ${usersToRemind.length} users to remind`);

    let sentCount = 0;
    let errorCount = 0;

    for (const user of usersToRemind) {
      try {
        // Aggregate all detrazioni from paid scans
        const allDetrazioni: Detrazione[] = [];
        for (const scan of user.scans) {
          const detrazioni = scan.detrazioni as unknown as Detrazione[];
          if (Array.isArray(detrazioni)) {
            allDetrazioni.push(...detrazioni);
          }
        }

        if (allDetrazioni.length === 0) {
          console.log(`[CRON] User ${user.email} has no detrazioni, skipping`);
          continue;
        }

        // Send reminder
        const sent = await sendReminder730(
          user.email,
          allDetrazioni,
          user.email.split('@')[0] // Simple name extraction
        );

        if (sent) {
          sentCount++;
          console.log(`[CRON] Reminder sent to ${user.email}`);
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

    console.log(`[CRON] 730 Reminder job completed: ${sentCount} sent, ${errorCount} errors`);

    return NextResponse.json({
      success: true,
      message: '730 reminders sent',
      sent: sentCount,
      errors: errorCount,
      total: usersToRemind.length,
    });

  } catch (error) {
    console.error('[CRON] 730 Reminder job failed:', error);
    return NextResponse.json({
      success: false,
      error: 'Cron job failed',
    }, { status: 500 });
  }
}
