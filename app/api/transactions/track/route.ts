import { NextRequest, NextResponse } from 'next/server';
import { validateTransactionSignature } from '@/lib/security';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { signature, type, from, to, amount, token } = body;

    // Validate signature
    if (!signature || !validateTransactionSignature(signature)) {
      return NextResponse.json(
        { error: 'Invalid transaction signature' },
        { status: 400 }
      );
    }

    // In a production environment, this would save to a database
    // For now, we'll just return success
    const transaction = {
      id: signature,
      signature,
      type,
      status: 'pending',
      from,
      to,
      amount,
      token,
      timestamp: Date.now(),
    };

    return NextResponse.json({
      success: true,
      transaction,
      message: 'Transaction tracked successfully',
    });
  } catch (error) {
    console.error('Transaction tracking error:', error);
    return NextResponse.json(
      { error: 'Failed to track transaction' },
      { status: 500 }
    );
  }
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const address = searchParams.get('address');

    if (!address) {
      return NextResponse.json(
        { error: 'Address parameter required' },
        { status: 400 }
      );
    }

    // In production, fetch from database
    // For now, return empty array
    return NextResponse.json({
      transactions: [],
      address,
    });
  } catch (error) {
    console.error('Error fetching transactions:', error);
    return NextResponse.json(
      { error: 'Failed to fetch transactions' },
      { status: 500 }
    );
  }
}
