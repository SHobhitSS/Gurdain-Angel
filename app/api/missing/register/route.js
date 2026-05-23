import { NextResponse } from 'next/server';
import connectDB from '@/lib/db';
import MissingChild from '@/models/MissingChild';
import { getUserIdFromRequest } from '@/lib/auth';
import { extractFaceDescriptor } from '@/lib/pythonFaceRecognition';
import { sendNotificationToRadius } from '@/lib/notifications';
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
    const childName = formData.get('childName');
    const age = parseInt(formData.get('age'));
    const gender = formData.get('gender');
    const description = formData.get('description');
    const latitude = parseFloat(formData.get('latitude'));
    const longitude = parseFloat(formData.get('longitude'));
    const address = formData.get('address') || '';
    const alertRadius = parseFloat(formData.get('alertRadius')) || 10;
    const imageFile = formData.get('image');
    
    if (!childName || !age || !gender || !description || !imageFile) {
      return NextResponse.json(
        { error: 'All required fields must be provided' },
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
    
    // Extract face descriptor – REQUIRED for matching to work
    let imageDescriptor = null;
    try {
      imageDescriptor = await extractFaceDescriptor(imagePath);
      if (!imageDescriptor || imageDescriptor.length === 0) {
        console.error('No face descriptor extracted from image');
        return NextResponse.json(
          {
            error:
              'Could not detect a clear face in the photo. Please upload a single, front-facing face with good lighting.',
          },
          { status: 400 }
        );
      }
    } catch (error) {
      console.error('Face extraction error (missing/register):', error);
      return NextResponse.json(
        {
          error:
            error.message ||
            'Face recognition service is unavailable. Please try again after starting the Python service.',
        },
        { status: 400 }
      );
    }
    
    // Create missing child record
    const missingChild = new MissingChild({
      parentId: userId,
      childName,
      age,
      gender,
      description,
      image: imageUrl,
      imageDescriptor,
      lastSeenLocation: {
        latitude,
        longitude,
        address,
      },
      alertRadius,
    });
    
    await missingChild.save();
    
    // Send notifications to users within radius
    if (latitude && longitude) {
      await sendNotificationToRadius(
        latitude,
        longitude,
        alertRadius,
        {
          title: 'Missing Child Alert',
          body: `${childName} has been reported missing. Please help us find them.`,
          icon: '/icon-192x192.png',
          data: {
            type: 'missing_child',
            childId: missingChild._id.toString(),
            url: `/missing/${missingChild._id}`,
          },
        }
      );
    }
    
    return NextResponse.json({
      success: true,
      missingChild: {
        id: missingChild._id,
        childName: missingChild.childName,
        image: missingChild.image,
      },
    });
  } catch (error) {
    console.error('Register missing child error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

