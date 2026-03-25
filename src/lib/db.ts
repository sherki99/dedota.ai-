// ============================================
// Database Service - DEDOTTO.ai
// Prisma CRUD operations for Users, Scans, Payments
// ============================================

import prisma from '@/lib/prisma'
import type { Detrazione } from '@/types'

// ============================================
// USER OPERATIONS
// ============================================

export async function getUserById(id: string) {
  return prisma.user.findUnique({
    where: { id },
  })
}

export async function getUserBySupabaseId(supabaseId: string) {
  return prisma.user.findUnique({
    where: { supabaseId },
  })
}

export async function getUserByEmail(email: string) {
  return prisma.user.findUnique({
    where: { email },
  })
}

export async function updateUser(
  id: string,
  data: {
    gdprConsent?: boolean
    reminderOptIn?: boolean
  }
) {
  return prisma.user.update({
    where: { id },
    data,
  })
}

// ============================================
// SCAN OPERATIONS
// ============================================

export interface SaveScanInput {
  userId: string
  detrazioni: Detrazione[]
  totaleRecuperabile: number
  pdfUrl?: string
}

export async function saveScan(input: SaveScanInput) {
  return prisma.scan.create({
    data: {
      userId: input.userId,
      detrazioni: input.detrazioni as unknown as object,
      totaleRecuperabile: input.totaleRecuperabile,
      pdfUrl: input.pdfUrl,
      paymentStatus: 'pending',
    },
  })
}

export async function getScanById(id: string) {
  return prisma.scan.findUnique({
    where: { id },
    include: {
      user: true,
      payment: true,
    },
  })
}

export async function getScansByUserId(userId: string) {
  return prisma.scan.findMany({
    where: { userId },
    orderBy: { createdAt: 'desc' },
    include: {
      payment: true,
    },
  })
}

export async function updateScanPaymentStatus(
  scanId: string,
  paymentStatus: 'pending' | 'completed' | 'failed'
) {
  return prisma.scan.update({
    where: { id: scanId },
    data: { paymentStatus },
  })
}

export async function updateScanPdfUrl(scanId: string, pdfUrl: string) {
  return prisma.scan.update({
    where: { id: scanId },
    data: { pdfUrl },
  })
}

export async function deleteScan(id: string) {
  return prisma.scan.delete({
    where: { id },
  })
}

// ============================================
// PAYMENT OPERATIONS
// ============================================

export interface CreatePaymentInput {
  scanId: string
  stripeSessionId: string
  amount: number
}

export async function createPayment(input: CreatePaymentInput) {
  return prisma.payment.create({
    data: {
      scanId: input.scanId,
      stripeSessionId: input.stripeSessionId,
      amount: input.amount,
      status: 'pending',
    },
  })
}

export async function getPaymentById(id: string) {
  return prisma.payment.findUnique({
    where: { id },
    include: {
      scan: {
        include: {
          user: true,
        },
      },
    },
  })
}

export async function getPaymentByStripeSessionId(stripeSessionId: string) {
  return prisma.payment.findUnique({
    where: { stripeSessionId },
    include: {
      scan: {
        include: {
          user: true,
        },
      },
    },
  })
}

export async function getPaymentByScanId(scanId: string) {
  return prisma.payment.findUnique({
    where: { scanId },
  })
}

export async function updatePaymentStatus(
  id: string,
  status: 'pending' | 'completed' | 'failed',
  completedAt?: Date
) {
  return prisma.payment.update({
    where: { id },
    data: {
      status,
      completedAt,
    },
  })
}

export async function updatePaymentByStripeSession(
  stripeSessionId: string,
  status: 'pending' | 'completed' | 'failed',
  completedAt?: Date
) {
  return prisma.payment.update({
    where: { stripeSessionId },
    data: {
      status,
      completedAt,
    },
  })
}

// ============================================
// COMBINED OPERATIONS
// ============================================

/**
 * Complete payment flow (atomic transaction):
 * 1. Update payment status to completed
 * 2. Update scan payment status to completed
 */
export async function completePayment(stripeSessionId: string) {
  return prisma.$transaction(async (tx) => {
    const payment = await tx.payment.update({
      where: { stripeSessionId },
      data: {
        status: 'completed',
        completedAt: new Date(),
      },
      include: {
        scan: true,
      },
    })

    // Update scan status
    await tx.scan.update({
      where: { id: payment.scanId },
      data: { paymentStatus: 'completed' },
    })

    return payment
  })
}

/**
 * Get user with all their scans and payments
 */
export async function getUserWithScans(userId: string) {
  return prisma.user.findUnique({
    where: { id: userId },
    include: {
      scans: {
        orderBy: { createdAt: 'desc' },
        include: {
          payment: true,
        },
      },
    },
  })
}

/**
 * Get scan statistics for a user
 */
export async function getUserScanStats(userId: string) {
  const scans = await prisma.scan.findMany({
    where: { userId },
    include: { payment: true },
  })

  const totalScans = scans.length
  const paidScans = scans.filter((s) => s.paymentStatus === 'completed').length
  const totalRecuperabile = scans
    .filter((s) => s.paymentStatus === 'completed')
    .reduce((sum, s) => sum + s.totaleRecuperabile, 0)

  return {
    totalScans,
    paidScans,
    totalRecuperabile,
  }
}
