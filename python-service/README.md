# Advanced Facial Recognition Service

This service provides robust facial recognition capabilities using OpenCV for face detection/preprocessing and a CNN-based deep learning model (FaceNet) for feature extraction.

## Features

- **OpenCV Integration**: Face detection, alignment, and image preprocessing (grayscale conversion, resizing, normalization, histogram equalization)
- **CNN-Based Feature Extraction**: Uses FaceNet model (128-dimensional embeddings) for robust facial feature extraction
- **Similarity Calculation**: Cosine similarity and Euclidean distance for matching
- **Configurable Threshold**: Default 70% similarity threshold for match/no-match decision
- **Robust to Variations**: Handles variations in lighting, pose, facial expressions, and partial occlusion
- **Face Alignment**: Automatic face alignment for better accuracy

## Installation

### Prerequisites
- Python 3.8 or higher
- pip
- 4GB+ RAM recommended (for TensorFlow/CNN models)

### Install Dependencies

**On macOS:**
```bash
pip install -r requirements.txt
```

**On Linux (Ubuntu/Debian):**
```bash
# Install system dependencies
sudo apt-get update
sudo apt-get install -y python3-opencv libopencv-dev

# Install Python dependencies
pip install -r requirements.txt
```

**On Windows:**
```bash
pip install -r requirements.txt
```

**Note:** The first time you run the service, DeepFace will automatically download the FaceNet model (~100MB). This happens automatically on first use.

## Running the Service

```bash
python app.py
```

The service will start on `http://localhost:5000`

## API Endpoints

### Health Check
```
GET /health
```

Returns service status and model information.

### Extract Face Embedding
```
POST /extract-face
Content-Type: multipart/form-data OR application/json

Body: image file OR { "image_base64": "..." }
```

Returns face embedding (128-dimensional vector from FaceNet model).

**Response:**
```json
{
  "success": true,
  "descriptor": [array of 128 numbers],
  "dimension": 128,
  "model": "Facenet"
}
```

### Compare Two Faces
```
POST /compare-faces
Content-Type: application/json

{
  "descriptor1": [array of numbers],
  "descriptor2": [array of numbers]
}
```

**Response:**
```json
{
  "success": true,
  "similarity": 85.5,
  "similarity_percentage": 85.5,
  "euclidean_distance": 0.234,
  "is_match": true,
  "match_threshold": 70,
  "decision": "Match",
  "model": "Facenet"
}
```

### Match Face Against Multiple Candidates
```
POST /match-face
Content-Type: application/json

{
  "descriptor": [array of numbers],
  "candidates": [
    {
      "id": "child_id_1",
      "descriptor": [array of numbers]
    },
    ...
  ],
  "threshold": 70
}
```

**Response:**
```json
{
  "success": true,
  "matches": [
    {
      "id": "child_id_1",
      "similarity": 87.3,
      "similarity_percentage": 87.3,
      "euclidean_distance": 0.198,
      "is_match": true,
      "decision": "Match"
    }
  ],
  "total_candidates": 10,
  "matches_found": 2,
  "threshold": 70,
  "model": "Facenet"
}
```

## How It Works

1. **Face Detection**: Uses OpenCV's face detector to locate faces in images
2. **Preprocessing**: 
   - Converts to appropriate color space
   - Applies histogram equalization for lighting normalization
   - Handles different image formats
3. **Face Alignment**: Automatically aligns faces for consistent feature extraction
4. **Feature Extraction**: Uses FaceNet CNN model to generate 128-dimensional embeddings
5. **Similarity Calculation**: 
   - Cosine similarity (normalized dot product)
   - Euclidean distance (for reference)
6. **Matching Decision**: Compares similarity against threshold (default 70%)

## Model Information

- **Model**: FaceNet (Google's face recognition model)
- **Embedding Dimension**: 128
- **Accuracy**: State-of-the-art accuracy on face recognition benchmarks
- **Robustness**: Handles variations in:
  - Lighting conditions
  - Facial pose (slight angles)
  - Facial expressions
  - Partial occlusion
  - Age differences (to some extent)

## Integration with Next.js

The Next.js application calls this Python service for facial recognition.
Make sure this service is running before using the child matching features.

The service is backward compatible with the existing API structure.

## Troubleshooting

### Model Download Issues
- First run will download FaceNet model (~100MB)
- Ensure stable internet connection
- Model is cached after first download

### Face Not Detected
- Ensure image has clear, front-facing face
- Image should be well-lit
- Face should be clearly visible (not too small)
- Try different image angles

### Performance
- First request may be slow (model loading ~5-10 seconds)
- Subsequent requests are faster (~1-2 seconds per image)
- Consider using GPU acceleration for production (requires TensorFlow GPU)

### Memory Issues
- FaceNet model requires ~500MB RAM
- If running out of memory, try reducing batch size or using a lighter model

## Advanced Configuration

You can modify the model in `app.py`:
- `MODEL_NAME = 'Facenet'` - Current model
- Other options: 'VGG-Face', 'OpenFace', 'DeepFace', 'DeepID', 'ArcFace', 'Dlib'

Each model has different characteristics:
- **FaceNet**: Best overall accuracy, 128-dim embeddings
- **VGG-Face**: Very accurate, 2622-dim embeddings
- **ArcFace**: State-of-the-art, best for difficult cases

## License

This service uses pre-trained models from the DeepFace library.
