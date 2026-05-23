'use client';

import { useState, useRef } from 'react';

export default function ImageUpload({ onImageChange, required = false, label = "Upload Image" }) {
  const [preview, setPreview] = useState(null);
  const [error, setError] = useState('');
  const fileInputRef = useRef(null);

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    setError('');

    if (!file) {
      setPreview(null);
      onImageChange(null);
      return;
    }

    // Validate file type
    if (!file.type.startsWith('image/')) {
      setError('Please select an image file');
      return;
    }

    // Validate file size (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
      setError('Image size must be less than 5MB');
      return;
    }

    // Create preview
    const reader = new FileReader();
    reader.onloadend = () => {
      setPreview(reader.result);
      onImageChange(file);
    };
    reader.readAsDataURL(file);
  };

  const handleRemove = () => {
    setPreview(null);
    setError('');
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
    onImageChange(null);
  };

  return (
    <div className="image-upload-container">
      <label className="form-label">{label} {required && '*'}</label>
      
      <div className="image-upload-area">
        {preview ? (
          <div className="image-preview-wrapper">
            <img src={preview} alt="Preview" className="image-preview" />
            <button
              type="button"
              onClick={handleRemove}
              className="btn-remove-image"
              aria-label="Remove image"
            >
              ✕
            </button>
          </div>
        ) : (
          <div
            className="image-upload-placeholder"
            onClick={() => fileInputRef.current?.click()}
          >
            <div className="upload-icon">📷</div>
            <p>Click to upload or drag and drop</p>
            <p className="upload-hint">PNG, JPG up to 5MB</p>
          </div>
        )}
        
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          onChange={handleFileChange}
          required={required}
          className="image-input"
        />
      </div>
      
      {error && <div className="alert alert-error">{error}</div>}
    </div>
  );
}

