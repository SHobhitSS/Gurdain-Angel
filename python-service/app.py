from flask import Flask, request, jsonify
from flask_cors import CORS
import cv2
import numpy as np
import os
from PIL import Image
import base64
import io
from deepface import DeepFace
from scipy.spatial.distance import cosine
import warnings
warnings.filterwarnings('ignore')

app = Flask(__name__)
CORS(app)  # Enable CORS for all routes

# Configuration
UPLOAD_FOLDER = 'uploads'
ALLOWED_EXTENSIONS = {'png', 'jpg', 'jpeg', 'gif', 'webp'}
DEFAULT_THRESHOLD = 70  # 70% similarity threshold
MODEL_NAME = 'Facenet'  # Using FaceNet model (can also use: VGG-Face, OpenFace, DeepFace, DeepID, Dlib, ArcFace)

os.makedirs(UPLOAD_FOLDER, exist_ok=True)

def allowed_file(filename):
    return '.' in filename and filename.rsplit('.', 1)[1].lower() in ALLOWED_EXTENSIONS

def preprocess_image(image_path):
    """
    Preprocess image using OpenCV:
    - Convert to grayscale if needed
    - Resize and normalize
    - Handle different lighting conditions
    """
    try:
        # Read image using OpenCV
        img = cv2.imread(image_path)
        if img is None:
            return None, "Could not read image"
        
        # Convert BGR to RGB (OpenCV uses BGR by default)
        img_rgb = cv2.cvtColor(img, cv2.COLOR_BGR2RGB)
        
        # Apply histogram equalization for better lighting
        img_yuv = cv2.cvtColor(img, cv2.COLOR_BGR2YUV)
        img_yuv[:,:,0] = cv2.equalizeHist(img_yuv[:,:,0])
        img_enhanced = cv2.cvtColor(img_yuv, cv2.COLOR_YUV2BGR)
        
        return img_enhanced, None
    except Exception as e:
        return None, f"Error preprocessing image: {str(e)}"

def extract_face_embedding(image_path):
    """
    Extract face embedding using DeepFace (CNN-based model)
    Uses FaceNet model which generates 128-dimensional embeddings
    Handles face detection, alignment, and feature extraction automatically
    """
    try:
        # Preprocess image
        img, error = preprocess_image(image_path)
        if error:
            return None, error
        
        # Use DeepFace to extract face embedding
        # DeepFace handles:
        # - Face detection (using MTCNN or OpenCV)
        # - Face alignment
        # - Feature extraction using CNN model
        # - Normalization
        
        try:
            # Extract embedding using FaceNet model
            embedding = DeepFace.represent(
                img_path=image_path,
                model_name=MODEL_NAME,
                enforce_detection=True,
                detector_backend='opencv',  # Use OpenCV for face detection
                align=True,  # Enable face alignment
                normalization='base'  # Base normalization
            )
            
            if not embedding or len(embedding) == 0:
                return None, "No face detected in the image"
            
            # DeepFace returns a list, get the first (and usually only) face
            face_embedding = embedding[0]['embedding']
            
            # Convert to list for JSON serialization
            embedding_list = face_embedding.tolist() if isinstance(face_embedding, np.ndarray) else list(face_embedding)
            
            return embedding_list, None
            
        except ValueError as e:
            error_msg = str(e)
            if "Face could not be detected" in error_msg or "No face detected" in error_msg:
                return None, "No face detected in the image. Please ensure the image contains a clear, front-facing face."
            elif "Multiple faces detected" in error_msg:
                return None, "Multiple faces detected. Please upload an image with only one face."
            else:
                return None, f"Face detection error: {error_msg}"
        except Exception as e:
            return None, f"Error extracting face embedding: {str(e)}"
            
    except Exception as e:
        return None, f"Error processing image: {str(e)}"

def calculate_similarity(embedding1, embedding2):
    """
    Calculate cosine similarity between two face embeddings
    Returns similarity percentage (0-100)
    Cosine similarity: 1 = identical, 0 = completely different
    
    For FaceNet embeddings:
    - Same person: typically 0.7-1.0 (70-100%)
    - Different person: typically 0.0-0.6 (0-60%)
    - Threshold of 0.7 (70%) is standard for match decision
    """
    try:
        # Convert to numpy arrays
        emb1 = np.array(embedding1, dtype=np.float32)
        emb2 = np.array(embedding2, dtype=np.float32)
        
        # Normalize embeddings (L2 normalization)
        # This ensures embeddings are on the unit sphere
        emb1_norm = emb1 / (np.linalg.norm(emb1) + 1e-10)
        emb2_norm = emb2 / (np.linalg.norm(emb2) + 1e-10)
        
        # Calculate cosine similarity (dot product of normalized vectors)
        cosine_sim = np.dot(emb1_norm, emb2_norm)
        
        # For normalized FaceNet embeddings, cosine similarity ranges from ~-1 to 1
        # But for face recognition, it's typically in the range 0 to 1 for valid comparisons
        # Convert to percentage (0-100)
        # We scale from [-1, 1] to [0, 100] to handle edge cases
        similarity_percentage = ((cosine_sim + 1) / 2) * 100
        
        # However, for FaceNet, we typically get values in [0, 1] range
        # So we can also use direct scaling, but the above is safer
        # For better accuracy with FaceNet, use direct scaling if similarity is positive
        if cosine_sim >= 0:
            similarity_percentage = cosine_sim * 100
        else:
            # Handle negative similarity (very different faces)
            similarity_percentage = 0
        
        # Clamp to 0-100 range
        similarity_percentage = max(0, min(100, similarity_percentage))
        
        return round(similarity_percentage, 2)
        
    except Exception as e:
        print(f"Error calculating similarity: {str(e)}")
        return 0.0

def calculate_euclidean_distance(embedding1, embedding2):
    """
    Calculate Euclidean distance between two embeddings
    Lower distance = more similar
    """
    try:
        emb1 = np.array(embedding1, dtype=np.float32)
        emb2 = np.array(embedding2, dtype=np.float32)
        distance = np.linalg.norm(emb1 - emb2)
        return round(distance, 4)
    except Exception as e:
        return float('inf')

@app.route('/health', methods=['GET'])
def health():
    """Health check endpoint"""
    return jsonify({
        'status': 'ok',
        'service': 'facial-recognition-cnn',
        'model': MODEL_NAME,
        'threshold': DEFAULT_THRESHOLD
    })

@app.route('/extract-face', methods=['POST'])
def extract_face():
    """
    Extract face embedding from uploaded image
    Accepts: multipart/form-data with 'image' file OR JSON with 'image_base64'
    Returns: JSON with face embedding (128+ dimensional vector) or error
    """
    try:
        filepath = None
        
        # Check if it's a file upload or base64
        if 'image' in request.files:
            file = request.files['image']
            
            if file.filename == '':
                return jsonify({'error': 'No file selected'}), 400
            
            if not allowed_file(file.filename):
                return jsonify({'error': 'Invalid file type. Only images are allowed.'}), 400
            
            # Save uploaded file temporarily
            filename = f"{os.urandom(8).hex()}_{file.filename}"
            filepath = os.path.join(UPLOAD_FOLDER, filename)
            file.save(filepath)
            
        elif request.is_json:
            # Handle base64 image
            data = request.get_json()
            image_base64 = data.get('image_base64')
            
            if not image_base64:
                return jsonify({'error': 'No image data provided'}), 400
            
            try:
                # Decode base64 image
                if ',' in image_base64:
                    image_base64 = image_base64.split(',')[-1]
                
                image_data = base64.b64decode(image_base64)
                filename = f"{os.urandom(8).hex()}.jpg"
                filepath = os.path.join(UPLOAD_FOLDER, filename)
                
                with open(filepath, 'wb') as f:
                    f.write(image_data)
            except Exception as e:
                return jsonify({'error': f'Invalid base64 image: {str(e)}'}), 400
        else:
            return jsonify({'error': 'No image provided. Send file or base64 image.'}), 400
        
        try:
            # Extract face embedding
            face_embedding, error = extract_face_embedding(filepath)
            
            if error:
                return jsonify({'error': error}), 400
            
            # Clean up temporary file
            if filepath and os.path.exists(filepath):
                os.remove(filepath)
            
            return jsonify({
                'success': True,
                'descriptor': face_embedding,
                'embedding': face_embedding,  # Alias for compatibility
                'dimension': len(face_embedding),
                'model': MODEL_NAME
            })
            
        except Exception as e:
            # Clean up on error
            if filepath and os.path.exists(filepath):
                os.remove(filepath)
            raise e
            
    except Exception as e:
        return jsonify({'error': f'Server error: {str(e)}'}), 500

@app.route('/compare-faces', methods=['POST'])
def compare_faces():
    """
    Compare two face embeddings
    Expects: JSON with 'descriptor1' and 'descriptor2' arrays (or 'embedding1' and 'embedding2')
    Returns: JSON with similarity percentage, distance, and match decision
    """
    try:
        data = request.get_json()
        
        if not data:
            return jsonify({'error': 'No JSON data provided'}), 400
        
        # Support both 'descriptor' and 'embedding' keys for compatibility
        embedding1 = data.get('descriptor1') or data.get('embedding1')
        embedding2 = data.get('descriptor2') or data.get('embedding2')
        
        if not embedding1 or not embedding2:
            return jsonify({'error': 'Both embeddings are required'}), 400
        
        if not isinstance(embedding1, list) or not isinstance(embedding2, list):
            return jsonify({'error': 'Embeddings must be arrays'}), 400
        
        if len(embedding1) != len(embedding2):
            return jsonify({'error': 'Embeddings must have the same dimension'}), 400
        
        # Calculate similarity
        similarity = calculate_similarity(embedding1, embedding2)
        euclidean_distance = calculate_euclidean_distance(embedding1, embedding2)
        
        # Determine if faces match (threshold: 70%)
        is_match = similarity >= DEFAULT_THRESHOLD
        
        return jsonify({
            'success': True,
            'similarity': similarity,
            'similarity_percentage': similarity,
            'euclidean_distance': euclidean_distance,
            'is_match': is_match,
            'match_threshold': DEFAULT_THRESHOLD,
            'decision': 'Match' if is_match else 'No Match',
            'model': MODEL_NAME
        })
        
    except Exception as e:
        return jsonify({'error': f'Server error: {str(e)}'}), 500

@app.route('/match-face', methods=['POST'])
def match_face():
    """
    Match a face embedding against multiple embeddings
    Expects: JSON with 'descriptor' (or 'embedding') and 'candidates' array
    Returns: JSON with matches sorted by similarity
    """
    try:
        data = request.get_json()
        
        if not data:
            return jsonify({'error': 'No JSON data provided'}), 400
        
        # Support both 'descriptor' and 'embedding' keys
        query_embedding = data.get('descriptor') or data.get('embedding')
        candidates = data.get('candidates', [])
        threshold = data.get('threshold', DEFAULT_THRESHOLD)
        
        if not query_embedding:
            return jsonify({'error': 'Query embedding is required'}), 400
        
        if not candidates:
            return jsonify({'error': 'Candidates list is required'}), 400
        
        if not isinstance(query_embedding, list):
            return jsonify({'error': 'Query embedding must be an array'}), 400
        
        matches = []
        
        for candidate in candidates:
            # Support both 'descriptor' and 'embedding' keys
            candidate_embedding = candidate.get('descriptor') or candidate.get('embedding')
            candidate_id = candidate.get('id')
            
            if not candidate_embedding or not isinstance(candidate_embedding, list):
                continue
            
            if len(query_embedding) != len(candidate_embedding):
                continue
            
            # Calculate similarity
            similarity = calculate_similarity(query_embedding, candidate_embedding)
            euclidean_distance = calculate_euclidean_distance(query_embedding, candidate_embedding)
            
            # Check if similarity meets threshold
            if similarity >= threshold:
                matches.append({
                    'id': candidate_id,
                    'similarity': similarity,
                    'similarity_percentage': similarity,
                    'euclidean_distance': euclidean_distance,
                    'is_match': True,
                    'decision': 'Match'
                })
        
        # Sort by similarity (highest first)
        matches.sort(key=lambda x: x['similarity'], reverse=True)
        
        return jsonify({
            'success': True,
            'matches': matches,
            'total_candidates': len(candidates),
            'matches_found': len(matches),
            'threshold': threshold,
            'model': MODEL_NAME
        })
        
    except Exception as e:
        return jsonify({'error': f'Server error: {str(e)}'}), 500

if __name__ == '__main__':
    import os

    port = int(os.environ.get("PYTHON_SERVICE_PORT", "5001"))

    print("=" * 60)
    print("Starting Advanced Facial Recognition Service")
    print("=" * 60)
    print(f"Model: {MODEL_NAME}")
    print(f"Default Threshold: {DEFAULT_THRESHOLD}%")
    print("Using OpenCV for face detection and preprocessing")
    print("Using CNN-based deep learning model for feature extraction")
    print("=" * 60)
    print("\nNote: First request may be slow (model loading)")
    print(f"Service will start on http://localhost:{port}\n")
    
    app.run(host='0.0.0.0', port=port, debug=True)
