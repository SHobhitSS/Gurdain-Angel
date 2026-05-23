import { NextResponse } from 'next/server';
import connectDB from '@/lib/db';
import MissingChild from '@/models/MissingChild';
import FoundChild from '@/models/FoundChild';
import User from '@/models/User';

export async function GET() {
  try {
    // Connect to database
    await connectDB();

    // Get total reported children (all missing child reports)
    const totalReported = await MissingChild.countDocuments();

    // Get total found children (status = 'found')
    const totalFound = await MissingChild.countDocuments({ status: 'found' });

    // Get active cases (status = 'missing')
    const activeCases = await MissingChild.countDocuments({ status: 'missing' });

    // Calculate success rate
    const successRate = totalReported > 0 
      ? ((totalFound / totalReported) * 100).toFixed(1) 
      : 0;

    // Get total community members (all users)
    const communityMembers = await User.countDocuments();

    // Calculate average response time (time between reportedAt and foundAt)
    const foundChildren = await MissingChild.find({ 
      status: 'found',
      foundAt: { $exists: true, $ne: null }
    }).select('reportedAt foundAt');

    let avgResponseTimeHours = 0;
    if (foundChildren.length > 0) {
      const totalHours = foundChildren.reduce((sum, child) => {
        if (child.foundAt && child.reportedAt) {
          const diffMs = new Date(child.foundAt) - new Date(child.reportedAt);
          const diffHours = diffMs / (1000 * 60 * 60);
          return sum + diffHours;
        }
        return sum;
      }, 0);
      avgResponseTimeHours = totalHours / foundChildren.length;
    }

    // Format response time
    let responseTime = 'N/A';
    if (avgResponseTimeHours > 0) {
      if (avgResponseTimeHours < 1) {
        const minutes = Math.round(avgResponseTimeHours * 60);
        responseTime = `${minutes} min`;
      } else if (avgResponseTimeHours < 24) {
        responseTime = `${avgResponseTimeHours.toFixed(1)} hours`;
      } else {
        const days = (avgResponseTimeHours / 24).toFixed(1);
        responseTime = `${days} days`;
      }
    }

    return NextResponse.json({
      success: true,
      stats: {
        totalReported,
        totalFound,
        activeCases,
        successRate: parseFloat(successRate),
        communityMembers,
        responseTime,
      },
    });
  } catch (error) {
    console.error('Error fetching statistics:', error);
    return NextResponse.json(
      { 
        success: false,
        error: 'Failed to fetch statistics',
        message: error.message 
      },
      { status: 500 }
    );
  }
}
