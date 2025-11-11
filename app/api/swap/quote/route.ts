import { NextRequest, NextResponse } from 'next/server';
import { swapSchema, rateLimit } from '@/lib/security';

const JUPITER_API_URL = process.env.NEXT_PUBLIC_JUPITER_API_URL || 'https://quote-api.jup.ag/v6';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const clientIp = request.headers.get('x-forwarded-for') || 'unknown';

    // Rate limiting
    if (!rateLimit(clientIp, 20, 60000)) {
      return NextResponse.json(
        { error: 'Too many requests. Please try again later.' },
        { status: 429 }
      );
    }

    // Validate input
    const validation = swapSchema.safeParse(body);
    if (!validation.success) {
      return NextResponse.json(
        { error: 'Invalid input', details: validation.error.errors },
        { status: 400 }
      );
    }

    const { inputMint, outputMint, amount, slippageBps } = validation.data;

    // Fetch quote from Jupiter
    const quoteResponse = await fetch(
      `${JUPITER_API_URL}/quote?inputMint=${inputMint}&outputMint=${outputMint}&amount=${amount}&slippageBps=${slippageBps}`
    );

    if (!quoteResponse.ok) {
      throw new Error('Failed to fetch swap quote');
    }

    const quote = await quoteResponse.json();

    return NextResponse.json({
      quote,
      timestamp: Date.now(),
    });
  } catch (error) {
    console.error('Swap quote error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch swap quote' },
      { status: 500 }
    );
  }
}
