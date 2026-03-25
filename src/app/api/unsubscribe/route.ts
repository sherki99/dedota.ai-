// ============================================
// API Route: /api/unsubscribe - DEDOTTO.ai
// Email Preferences Management
// ============================================

import { type NextRequest } from 'next/server';
import { z } from 'zod';
import prisma from '@/lib/prisma';
import { success, ApiErrors } from '@/lib/api-response';
import { logger } from '@/lib/logger';

// ============================================
// REQUEST VALIDATION
// ============================================

const UnsubscribeRequestSchema = z.object({
  email: z.string().email('Email non valida'),
  reminderOptIn: z.boolean(),
});

// ============================================
// POST HANDLER
// ============================================

export async function POST(request: NextRequest) {
  logger.debug('Unsubscribe request received');

  try {
    const body = await request.json();

    // Validate request
    const parseResult = UnsubscribeRequestSchema.safeParse(body);
    if (!parseResult.success) {
      return ApiErrors.validationError(
        parseResult.error.errors[0]?.message || 'Richiesta non valida'
      );
    }

    const { email, reminderOptIn } = parseResult.data;

    // Find user by email
    const user = await prisma.user.findUnique({
      where: { email },
    });

    if (!user) {
      // Don't reveal if email exists or not (security)
      logger.debug('Email not found for unsubscribe', { email });
      return success({ message: 'Preferenze aggiornate' });
    }

    // Update user preferences
    await prisma.user.update({
      where: { email },
      data: { reminderOptIn },
    });

    logger.info('User preferences updated', { email, reminderOptIn });

    return success({
      message: reminderOptIn
        ? 'Promemoria riattivati'
        : 'Promemoria disattivati',
      reminderOptIn,
    });

  } catch (error) {
    logger.error('Unsubscribe error', error as Error);
    return ApiErrors.internalError('Errore durante il salvataggio');
  }
}

// ============================================
// GET HANDLER (Check Status)
// ============================================

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const token = searchParams.get('token');

  if (!token) {
    return ApiErrors.missingField('token');
  }

  try {
    // Decode email from token
    const email = Buffer.from(token, 'base64').toString('utf-8');

    // Find user
    const user = await prisma.user.findUnique({
      where: { email },
      select: {
        email: true,
        reminderOptIn: true,
      },
    });

    if (!user) {
      return ApiErrors.userNotFound();
    }

    return success({
      email: user.email,
      reminderOptIn: user.reminderOptIn,
    });

  } catch (error) {
    logger.error('Unsubscribe token decode error', error as Error);
    return ApiErrors.validationError('Token non valido');
  }
}
