import { NextRequest, NextResponse } from 'next/server';
import { transferSchema, rateLimit, checkSuspiciousActivity } from '@/lib/security';
import { PublicKey } from '@solana/web3.js';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const clientIp = request.headers.get('x-forwarded-for') || 'unknown';

    // Rate limiting
    if (!rateLimit(clientIp, 10, 60000)) {
      return NextResponse.json(
        { error: 'Too many requests. Please try again later.' },
        { status: 429 }
      );
    }

    // Validate input
    const validation = transferSchema.safeParse(body);
    if (!validation.success) {
      return NextResponse.json(
        { error: 'Invalid input', details: validation.error.errors },
        { status: 400 }
      );
    }

    const { recipientAddress, amount } = validation.data;

    // Check for suspicious activity
    const suspiciousCheck = checkSuspiciousActivity(recipientAddress, amount);
    if (suspiciousCheck.suspicious) {
      return NextResponse.json(
        { error: 'Transaction flagged', reason: suspiciousCheck.reason },
        { status: 403 }
      );
    }

    // Additional validation: check if recipient address is valid
    try {
      new PublicKey(recipientAddress);
    } catch {
      return NextResponse.json(
        { error: 'Invalid recipient address' },
        { status: 400 }
      );
    }

    return NextResponse.json({
      valid: true,
      message: 'Transfer validated successfully',
    });
  } catch (error) {
    console.error('Transfer validation error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
