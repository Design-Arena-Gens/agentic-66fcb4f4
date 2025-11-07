import { NextRequest, NextResponse } from 'next/server';
import { saveMealSelection, getMealSelection, getUserMealSelections } from '@/lib/db';
import { verifyToken } from '@/lib/auth';

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  try {
    const authHeader = request.headers.get('authorization');
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const token = authHeader.substring(7);
    const user = verifyToken(token);

    if (!user) {
      return NextResponse.json({ error: 'Invalid token' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const date = searchParams.get('date');

    if (date) {
      const selection = getMealSelection(user.id, date);
      return NextResponse.json(selection);
    }

    const selections = getUserMealSelections(user.id);
    return NextResponse.json(selections);
  } catch (error) {
    console.error('Selection fetch error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const authHeader = request.headers.get('authorization');
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const token = authHeader.substring(7);
    const user = verifyToken(token);

    if (!user) {
      return NextResponse.json({ error: 'Invalid token' }, { status: 401 });
    }

    const body = await request.json();
    const { menuId, date, breakfast, lunch, eveningSnacks, selectedItems } = body;

    if (!menuId || !date) {
      return NextResponse.json(
        { error: 'menuId and date are required' },
        { status: 400 }
      );
    }

    const selection = saveMealSelection({
      userId: user.id,
      menuId,
      date,
      breakfast: breakfast || false,
      lunch: lunch || false,
      eveningSnacks: eveningSnacks || false,
      selectedItems: selectedItems || {}
    });

    return NextResponse.json(selection);
  } catch (error) {
    console.error('Selection save error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
