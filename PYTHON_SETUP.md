# Python Facial Recognition Setup

This project uses Python for accurate facial recognition. Follow these steps to set it up.

## Quick Start

### 1. Install Python Dependencies

```bash
cd python-service
pip install -r requirements.txt
```

**Note:** Installing `dlib` can be tricky. If you encounter issues:

**macOS:**
```bash
brew install cmake dlib
pip install -r requirements.txt
```

**Linux (Ubuntu/Debian):**
```bash
sudo apt-get update
sudo apt-get install -y cmake libopenblas-dev liblapack-dev libx11-dev libgtk-3-dev
pip install -r requirements.txt
```

**Windows:**
- Install Visual Studio Build Tools first
- Then: `pip install -r requirements.txt`

**Alternative (if dlib fails):**
```bash
pip install dlib-binary
```

### 2. Start Python Service

**macOS/Linux:**
```bash
cd python-service
chmod +x start.sh
./start.sh
```

**Windows:**
```bash
cd python-service
start.bat
```

**Or manually:**
```bash
cd python-service
python app.py
```

The service will start on `http://localhost:5000`

### 3. Configure Environment (Optional)

Add to `.env.local`:
```env
PYTHON_SERVICE_URL=http://localhost:5000
```

### 4. Start Next.js Application

In a separate terminal:
```bash
npm run dev
```

## How It Works

1. **When a missing child is registered:**
   - Photo is sent to Python service
   - Python extracts 128-dimensional face descriptor
   - Descriptor is stored in MongoDB

2. **When a found child is reported:**
   - Photo is sent to Python service
   - Python extracts face descriptor
   - Descriptor is compared with all missing children
   - Matches above 70% similarity trigger notifications

## API Endpoints

The Python service provides:

- `GET /health` - Health check
- `POST /extract-face` - Extract face descriptor from image
- `POST /compare-faces` - Compare two face descriptors
- `POST /match-face` - Match against multiple candidates

## Troubleshooting

### Python service not starting
- Check Python version: `python --version` (need 3.8+)
- Check if port 5000 is available
- Check error messages in terminal

### dlib installation fails
- Use `dlib-binary`: `pip install dlib-binary`
- Or follow dlib compilation guide: https://github.com/davisking/dlib

### Face not detected
- Ensure image has clear, front-facing face
- Image should be well-lit
- Face should be clearly visible

### Service connection error
- Make sure Python service is running: `curl http://localhost:5000/health`
- Check `PYTHON_SERVICE_URL` in `.env.local`
- Check firewall settings

## Testing

Test the Python service:
```bash
curl http://localhost:5000/health
```

Should return: `{"status":"ok","service":"facial-recognition"}`

## Production

For production:
- Use a process manager (PM2, supervisor)
- Run on a separate server
- Use environment variables for configuration
- Consider GPU acceleration for better performance

## Fallback

If Python service is unavailable, the system falls back to simplified image matching (less accurate).









