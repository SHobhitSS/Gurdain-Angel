import { NextResponse } from 'next/server';
import connectDB from '@/lib/db';
import MissingChild from '@/models/MissingChild';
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
    const missingChild = await MissingChild.findById(id).populate('parentId', 'name email phone');
    
    if (!missingChild) {
      return NextResponse.json(
        { error: 'Missing child not found' },
        { status: 404 }
      );
    }
    
    return NextResponse.json({
      success: true,
      missingChild: {
        id: missingChild._id,
        childName: missingChild.childName,
        age: missingChild.age,
        gender: missingChild.gender,
        description: missingChild.description,
        image: missingChild.image,
        lastSeenLocation: missingChild.lastSeenLocation,
        reportedAt: missingChild.reportedAt,
        status: missingChild.status,
      },
    });
  } catch (error) {
    console.error('Get missing child error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}









