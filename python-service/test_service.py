"""
Test script for the facial recognition service
Tests face extraction, comparison, and matching functionality
"""

import requests
import json
import base64
import os

SERVICE_URL = "http://localhost:5000"

def test_health():
    """Test health endpoint"""
    print("Testing health endpoint...")
    response = requests.get(f"{SERVICE_URL}/health")
    print(f"Status: {response.status_code}")
    print(f"Response: {json.dumps(response.json(), indent=2)}")
    print()

def test_extract_face(image_path):
    """Test face extraction from image"""
    print(f"Testing face extraction from {image_path}...")
    
    if not os.path.exists(image_path):
        print(f"Error: Image file not found: {image_path}")
        return None
    
    with open(image_path, 'rb') as f:
        files = {'image': f}
        response = requests.post(f"{SERVICE_URL}/extract-face", files=files)
    
    if response.status_code == 200:
        data = response.json()
        print(f"Success! Embedding dimension: {data.get('dimension')}")
        print(f"Model: {data.get('model')}")
        return data.get('descriptor')
    else:
        print(f"Error: {response.status_code}")
        print(f"Response: {response.text}")
        return None

def test_compare_faces(embedding1, embedding2):
    """Test face comparison"""
    print("Testing face comparison...")
    
    payload = {
        "descriptor1": embedding1,
        "descriptor2": embedding2
    }
    
    response = requests.post(
        f"{SERVICE_URL}/compare-faces",
        json=payload
    )
    
    if response.status_code == 200:
        data = response.json()
        print(f"Similarity: {data.get('similarity')}%")
        print(f"Match: {data.get('is_match')}")
        print(f"Decision: {data.get('decision')}")
        return data
    else:
        print(f"Error: {response.status_code}")
        print(f"Response: {response.text}")
        return None

def test_match_face(query_embedding, candidates):
    """Test face matching against multiple candidates"""
    print("Testing face matching...")
    
    payload = {
        "descriptor": query_embedding,
        "candidates": candidates,
        "threshold": 70
    }
    
    response = requests.post(
        f"{SERVICE_URL}/match-face",
        json=payload
    )
    
    if response.status_code == 200:
        data = response.json()
        print(f"Matches found: {data.get('matches_found')}")
        print(f"Total candidates: {data.get('total_candidates')}")
        for match in data.get('matches', []):
            print(f"  - ID: {match.get('id')}, Similarity: {match.get('similarity')}%")
        return data
    else:
        print(f"Error: {response.status_code}")
        print(f"Response: {response.text}")
        return None

if __name__ == "__main__":
    print("=" * 60)
    print("Facial Recognition Service Test")
    print("=" * 60)
    print()
    
    # Test health
    test_health()
    
    # Test with sample images (if available)
    # Uncomment and provide image paths to test:
    """
    image1_path = "test_image1.jpg"
    image2_path = "test_image2.jpg"
    
    embedding1 = test_extract_face(image1_path)
    embedding2 = test_extract_face(image2_path)
    
    if embedding1 and embedding2:
        test_compare_faces(embedding1, embedding2)
        
        # Test matching
        candidates = [
            {"id": "test1", "descriptor": embedding1},
            {"id": "test2", "descriptor": embedding2}
        ]
        test_match_face(embedding1, candidates)
    """
    
    print("=" * 60)
    print("Test completed!")
    print("=" * 60)
