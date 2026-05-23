// Python Facial Recognition Service Integration

const PYTHON_SERVICE_URL = process.env.PYTHON_SERVICE_URL || 'http://localhost:4000';

/**
 * Check if Python service is available
 */
export async function checkPythonService() {
  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 2000); // 2 second timeout
    
    const response = await fetch(`${PYTHON_SERVICE_URL}/health`, {
      signal: controller.signal,
    });
    
    clearTimeout(timeoutId);
    
    if (!response.ok) {
      return false;
    }
    
    let data;
    try {
      data = await response.json();
    } catch (e) {
      return false;
    }
    
    return data.status === 'ok';
  } catch (error) {
    // Service not available or timeout
    return false;
  }
}

/**
 * Extract face descriptor from image file path
 * @param {string} imagePath - Path to image file
 * @returns {Promise<Array<number>>} Face descriptor (128 numbers)
 */
export async function extractFaceDescriptor(imagePath) {
  // First check if Python service is available
  const isAvailable = await checkPythonService();
  
  if (!isAvailable) {
    throw new Error(
      'Python face recognition service is unavailable. Please ensure the Python service is running on the configured URL.',
    );
  }
  
  try {
    const fs = await import('fs/promises');
    
    // Read file buffer
    const fileBuffer = await fs.readFile(imagePath);
    
    // Convert to base64
    const imageBase64 = fileBuffer.toString('base64');
    
    // Send as JSON with base64
    const response = await fetch(`${PYTHON_SERVICE_URL}/extract-face`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        image_base64: imageBase64,
      }),
    });
    
    if (!response.ok) {
      let errorMessage = 'Failed to extract face descriptor';
      try {
        const errorData = await response.json();
        errorMessage = errorData.error || errorMessage;
      } catch (e) {
        // If response is not JSON, get text
        const text = await response.text();
        errorMessage = text || errorMessage;
      }
      throw new Error(errorMessage);
    }
    
    let data;
    try {
      data = await response.json();
    } catch (jsonError) {
      const text = await response.text();
      throw new Error(`Invalid JSON response from Python service: ${text.substring(0, 200)}`);
    }
    
    if (!data.success || !data.descriptor) {
      throw new Error('No face descriptor returned from Python service');
    }
    
    return data.descriptor;
  } catch (error) {
    console.error('Error extracting face descriptor from Python service:', error);
    throw error;
  }
}

// Normalize similarity / distance outputs from Python service to 0‑100%
function normalizeSimilarity({ similarity, distance }) {
  // If Python returns similarity 0‑1, scale to 0‑100
  if (typeof similarity === 'number') {
    if (similarity <= 1) {
      return Math.max(0, Math.min(100, similarity * 100));
    }
    // Already 0‑100
    return Math.max(0, Math.min(100, similarity));
  }

  // Fallback: convert euclidean distance to similarity
  if (typeof distance === 'number') {
    // For typical 128‑D embeddings, distances ≈ 0.4‑0.6 are similar faces.
    const maxReasonableDistance = 1.0;
    const normalized = 1 - Math.min(distance, maxReasonableDistance) / maxReasonableDistance;
    return Math.max(0, Math.min(100, normalized * 100));
  }

  throw new Error('Python service did not return similarity or distance');
}

// Local Euclidean distance between two descriptors
function euclideanDistance(descriptor1, descriptor2) {
  if (!Array.isArray(descriptor1) || !Array.isArray(descriptor2)) {
    return Number.POSITIVE_INFINITY;
  }

  const len = Math.min(descriptor1.length, descriptor2.length);
  if (len === 0) {
    return Number.POSITIVE_INFINITY;
  }

  let sumSq = 0;
  for (let i = 0; i < len; i++) {
    const a = Number(descriptor1[i]);
    const b = Number(descriptor2[i]);
    if (!Number.isFinite(a) || !Number.isFinite(b)) continue;
    const diff = a - b;
    sumSq += diff * diff;
  }
  return Math.sqrt(sumSq);
}

/**
 * Find matching children from database
 * @param {Array<number>} foundChildDescriptor - Face descriptor of found child
 * @param {number} threshold - Similarity threshold (default: 70)
 * @returns {Promise<Array>} Array of matches
 */
export async function findMatchingChildren(foundChildDescriptor, threshold = 70) {
  try {
    // Ensure database is connected
    const connectDB = (await import('./db')).default;
    await connectDB();
    
    const MissingChildModule = await import('../models/MissingChild');
    const MissingChild = MissingChildModule.default || MissingChildModule;
    
    if (!MissingChild || typeof MissingChild.find !== 'function') {
      throw new Error('MissingChild model not properly loaded');
    }
    
    // Get all missing children with face descriptors
    const missingChildren = await MissingChild.find({
      status: 'missing',
      imageDescriptor: { $exists: true, $ne: null },
    });
    
    if (missingChildren.length === 0) {
      return [];
    }
    
    const matches = [];

    // Pure Node.js matching using local Euclidean distance
    for (const child of missingChildren) {
      const distance = euclideanDistance(foundChildDescriptor, child.imageDescriptor);

      if (!Number.isFinite(distance)) {
        continue;
      }

      // Convert distance to 0‑100 similarity score
      const similarity = normalizeSimilarity({ similarity: null, distance });

      if (similarity >= threshold) {
        matches.push({
          missingChild: child,
          similarity,
          distance,
          euclideanDistance: distance,
        });
      }
    }

    // Sort matches by similarity (highest first)
    matches.sort((a, b) => (b.similarity || 0) - (a.similarity || 0));

    return matches;
  } catch (error) {
    console.error('Error finding matching children:', error);
    throw error;
  }
}
