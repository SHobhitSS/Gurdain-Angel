# Setup Guide for Advanced Facial Recognition Service

## Quick Start

1. **Install Python Dependencies**
   ```bash
   cd python-service
   pip install -r requirements.txt
   ```

2. **Start the Service**
   ```bash
   python app.py
   ```

3. **Verify it's Running**
   - Service should start on `http://localhost:5000`
   - Visit `http://localhost:5000/health` to check status

## First Run

On the first run, DeepFace will automatically download the FaceNet model (~100MB). This happens automatically when you make the first face extraction request.

**Note**: Ensure you have a stable internet connection for the first run.

## System Requirements

- **Python**: 3.8 or higher
- **RAM**: 4GB+ recommended (model uses ~500MB)
- **Disk Space**: ~500MB for models and dependencies
- **Internet**: Required for first-time model download

## Troubleshooting

### Issue: ModuleNotFoundError for deepface

**Solution:**
```bash
pip install deepface
```

### Issue: TensorFlow errors

**Solution:**
```bash
pip install --upgrade tensorflow
```

### Issue: OpenCV not found

**Solution:**
```bash
pip install opencv-python
```

### Issue: Model download fails

**Solution:**
- Check internet connection
- The model will be downloaded to `~/.deepface/weights/` directory
- You can manually download if needed

### Issue: Face not detected

**Possible causes:**
- Image quality too low
- Face too small in image
- Face at extreme angle
- Poor lighting

**Solutions:**
- Use clear, front-facing photos
- Ensure face is clearly visible
- Good lighting conditions
- Face should be at least 100x100 pixels

## Testing the Service

Run the test script:
```bash
python test_service.py
```

Or test manually:
```bash
# Health check
curl http://localhost:5000/health

# Extract face (replace with your image path)
curl -X POST -F "image=@test_image.jpg" http://localhost:5000/extract-face
```

## Performance Tips

1. **First Request**: Slow (~5-10 seconds) due to model loading
2. **Subsequent Requests**: Faster (~1-2 seconds per image)
3. **GPU Acceleration**: For production, install TensorFlow GPU for 10x speedup

## Integration with Next.js

The service is automatically used by the Next.js application when:
- Reporting a missing child (extracts face embedding)
- Reporting a found child (matches against missing children)

Make sure the service is running before using these features.

## Model Information

- **Model**: FaceNet (Google)
- **Embedding Size**: 128 dimensions
- **Accuracy**: State-of-the-art on standard benchmarks
- **Threshold**: 70% similarity for match decision

## Advanced: Changing the Model

Edit `app.py` and change:
```python
MODEL_NAME = 'Facenet'  # Change to: 'VGG-Face', 'ArcFace', etc.
```

Available models:
- `Facenet`: Best balance (128-dim, fast, accurate)
- `VGG-Face`: Very accurate (2622-dim, slower)
- `ArcFace`: Best for difficult cases (512-dim)
- `OpenFace`: Lightweight (128-dim, faster but less accurate)
