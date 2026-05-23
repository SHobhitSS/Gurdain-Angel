import { NextResponse } from 'next/server';
import connectDB from '@/lib/db';
import FoundChild from '@/models/FoundChild';
import { getUserIdFromRequest } from '@/lib/auth';

export async function GET(request, { params }) {
  try {
    await connectDB();
    
    const userId = await getUserIdFromRequest(request);
    if (!userId) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }
    
    const { id } = params;
    const foundChild = await FoundChild.findById(id).populate('angelId', 'name email phone');
    
    if (!foundChild) {
      return NextResponse.json(
        { error: 'Found child record not found' },
        { status: 404 }
      );
    }
    
    return NextResponse.json({
      success: true,
      foundChild: {
        id: foundChild._id,
        image: foundChild.image,
        location: foundChild.location,
        additionalInfo: foundChild.additionalInfo,
        reportedAt: foundChild.reportedAt,
        matchConfidence: foundChild.matchConfidence,
      },
    });
  } catch (error) {
    console.error('Get found child error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}









