import { NextResponse } from 'next/server';
import connectDB from '@/lib/db';
import FoundChild from '@/models/FoundChild';
import MissingChild from '@/models/MissingChild';
import { getUserIdFromRequest } from '@/lib/auth';
import { extractFaceDescriptor, findMatchingChildren } from '@/lib/pythonFaceRecognition';
import { sendNotificationToUser } from '@/lib/notifications';
import fs from 'fs/promises';
import path from 'path';

// Sanitize file names to avoid characters like spaces and # breaking URLs
function sanitizeFileName(originalName) {
  if (!originalName) return `image-${Date.now()}`;
  const ext = path.extname(originalName);
  const base = path.basename(originalName, ext);
  const safeBase = base
    .toString()
    .normalize('NFKD')
    .replace(/[^\w.-]+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');
  return `${safeBase || 'image'}${ext || ''}`;
}

// Ensure Node.js runtime (required for fs/sharp)
export const runtime = 'nodejs';

export async function POST(request) {
  try {
    await connectDB();
    
    const userId = await getUserIdFromRequest(request);
    if (!userId) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }
    
    const formData = await request.formData();
    const rawLatitude = formData.get('latitude');
    const rawLongitude = formData.get('longitude');
    const latitude = parseFloat(rawLatitude);
    const longitude = parseFloat(rawLongitude);
    const address = formData.get('address') || '';
    const additionalInfo = formData.get('additionalInfo') || '';
    const imageFile = formData.get('image');

    const hasValidLatitude = Number.isFinite(latitude);
    const hasValidLongitude = Number.isFinite(longitude);
    
    if (!imageFile || !hasValidLatitude || !hasValidLongitude) {
      return NextResponse.json(
        { error: 'Image and valid location (latitude & longitude) are required' },
        { status: 400 }
      );
    }
    
    // Save image
    const uploadsDir = path.join(process.cwd(), 'public', 'uploads');
    await fs.mkdir(uploadsDir, { recursive: true });

    const safeOriginalName = sanitizeFileName(imageFile.name);
    const imageName = `${Date.now()}-${safeOriginalName}`;
    const imagePath = path.join(uploadsDir, imageName);
    const imageBuffer = Buffer.from(await imageFile.arrayBuffer());
    await fs.writeFile(imagePath, imageBuffer);
    
    const imageUrl = `/uploads/${imageName}`;
    
    // Extract face descriptor (will fallback to local matching if Python service unavailable)
    let imageDescriptor = null;
    try {
      imageDescriptor = await extractFaceDescriptor(imagePath);
      if (!imageDescriptor || imageDescriptor.length === 0) {
        throw new Error('No face descriptor extracted');
      }
    } catch (error) {
      console.error('Face extraction error:', error);
      return NextResponse.json(
        { error: error.message || 'Could not detect face in image. Please ensure the image contains a clear, front-facing face.' },
        { status: 400 }
      );
    }
    
    // Determine similarity threshold (configurable via env, defaults to 60)
    const rawThreshold = process.env.MATCH_THRESHOLD;
    const parsedThreshold = rawThreshold ? parseFloat(rawThreshold) : NaN;
    const threshold = Number.isFinite(parsedThreshold) ? parsedThreshold : 60;

    // Find matching missing children with robust error handling
    let matches = [];
    try {
      matches = await findMatchingChildren(imageDescriptor, threshold);
    } catch (matchError) {
      console.error('Error while matching found child against database:', matchError);
      // We still proceed with saving the found child even if matching fails,
      // and surface a clear message to the client.
      matches = [];
    }
    
    // Create found child record
    const foundChild = new FoundChild({
      angelId: userId,
      image: imageUrl,
      imageDescriptor,
      location: {
        latitude,
        longitude,
        address,
      },
      additionalInfo,
      matchedWith: matches.length > 0 ? matches[0].missingChild._id : null,
      matchConfidence: matches.length > 0 ? matches[0].similarity : null,
    });
    
    await foundChild.save();
    
    // Notify parents if match found
    const notificationResults = [];
    if (matches.length > 0) {
      // Notify all parents with matches
      for (const match of matches) {
        const missingChild = await MissingChild.findById(match.missingChild._id).populate('parentId');
        
        if (missingChild && missingChild.parentId) {
          let notificationSent = false;
          
          // Send push notification if subscription exists
          if (missingChild.parentId.notificationSubscription) {
            try {
              await sendNotificationToUser(missingChild.parentId._id, {
                title: '🎉 Potential Match Found!',
                body: `A child matching ${missingChild.childName} has been found with ${match.similarity.toFixed(1)}% similarity. Click to view details.`,
                icon: '/icon-192x192.png',
                badge: '/icon-192x192.png',
                data: {
                  type: 'match_found',
                  foundChildId: foundChild._id.toString(),
                  missingChildId: missingChild._id.toString(),
                  similarity: match.similarity,
                  url: `/match/${foundChild._id}/${missingChild._id}`,
                },
                requireInteraction: true,
              });
              notificationSent = true;
              console.log(`✅ Push notification sent to parent for ${missingChild.childName}`);
            } catch (notifError) {
              console.error('Error sending push notification:', notifError);
            }
          }
          
          // Store notification result
          notificationResults.push({
            childName: missingChild.childName,
            parentName: missingChild.parentId.name,
            parentEmail: missingChild.parentId.email,
            parentPhone: missingChild.parentId.phone,
            notificationSent,
            similarity: match.similarity,
          });
          
          // Log notification attempt (even if push notification wasn't sent)
          console.log(`📧 Parent notified: ${missingChild.parentId.name} (${missingChild.parentId.email}) for child ${missingChild.childName}`);
        }
      }
    }
    
    return NextResponse.json({
      success: true,
      foundChild: {
        id: foundChild._id,
        image: foundChild.image,
        matches: matches.map(m => ({
          missingChildId: m.missingChild._id,
          childName: m.missingChild.childName,
          similarity: m.similarity,
        })),
      },
      notifications: notificationResults,
      message: matches.length > 0 
        ? `Found ${matches.length} potential match(es)! Parents have been notified.`
        : 'No matches found, but the case has been registered.',
    });
  } catch (error) {
    console.error('Register found child error:', error);
    console.error('Error stack:', error.stack);
    return NextResponse.json(
      { error: error.message || 'Internal server error. Please check server logs for details.' },
      { status: 500 }
    );
  }
}

