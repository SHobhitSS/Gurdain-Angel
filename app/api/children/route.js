import { NextResponse } from 'next/server';
import connectDB from '@/lib/db';
import MissingChild from '@/models/MissingChild';
import FoundChild from '@/models/FoundChild';

export async function GET(request) {
  try {
    await connectDB();

    const { searchParams } = new URL(request.url);
    const status = searchParams.get('status'); // 'all', 'missing', 'found'

    // Fetch missing children
    let missingChildrenQuery = {};
    if (status && status !== 'all') {
      if (status === 'missing') {
        missingChildrenQuery = { status: 'missing' };
      } else if (status === 'found') {
        missingChildrenQuery = { status: 'found' };
      }
    }

    const missingChildren = await MissingChild.find(missingChildrenQuery)
      .populate('parentId', 'name email')
      .sort({ reportedAt: -1 }) // Most recent first
      .limit(50) // Limit to 50 most recent
      .lean();

    // Format missing children data
    const formattedMissing = missingChildren.map(child => ({
      id: child._id.toString(),
      name: child.childName,
      age: child.age,
      gender: child.gender,
      description: child.description,
      image: child.image,
      location: child.lastSeenLocation?.address || 
                `${child.lastSeenLocation?.latitude?.toFixed(4)}, ${child.lastSeenLocation?.longitude?.toFixed(4)}`,
      status: child.status === 'missing' ? 'Missing' : child.status === 'found' ? 'Found' : 'Closed',
      lastSeen: child.reportedAt ? new Date(child.reportedAt).toLocaleDateString() : 'N/A',
      reportedAt: child.reportedAt,
      type: 'missing',
    }));

    // Fetch found children (only if status is 'all' or 'found')
    let foundChildren = [];
    if (!status || status === 'all' || status === 'found') {
      const foundChildrenData = await FoundChild.find()
        .populate('angelId', 'name email')
        .populate('matchedWith', 'childName age gender')
        .sort({ reportedAt: -1 })
        .limit(50)
        .lean();

      foundChildren = foundChildrenData.map(child => ({
        id: child._id.toString(),
        name: child.matchedWith?.childName || 'Unknown',
        age: child.matchedWith?.age || 'N/A',
        gender: child.matchedWith?.gender || 'Unknown',
        description: child.additionalInfo || 'Found child reported by community member',
        image: child.image,
        location: child.location?.address || 
                  `${child.location?.latitude?.toFixed(4)}, ${child.location?.longitude?.toFixed(4)}`,
        status: 'Found',
        lastSeen: child.reportedAt ? new Date(child.reportedAt).toLocaleDateString() : 'N/A',
        reportedAt: child.reportedAt,
        type: 'found',
        matchConfidence: child.matchConfidence,
      }));
    }

    // Combine and sort by reportedAt
    let allChildren = [...formattedMissing, ...foundChildren];
    allChildren.sort((a, b) => {
      const dateA = new Date(a.reportedAt || 0);
      const dateB = new Date(b.reportedAt || 0);
      return dateB - dateA; // Most recent first
    });

    return NextResponse.json({
      success: true,
      children: allChildren,
      count: allChildren.length,
    });
  } catch (error) {
    console.error('Error fetching children:', error);
    return NextResponse.json(
      {
        success: false,
        error: 'Failed to fetch children',
        message: error.message,
      },
      { status: 500 }
    );
  }
}

