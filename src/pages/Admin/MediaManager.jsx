import React, { useEffect, useState, useCallback } from 'react';
import { Upload, Trash2, CheckCircle, Loader } from 'lucide-react';

const MediaManager = () => {
  const [mediaList, setMediaList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [isDragOver, setIsDragOver] = useState(false);

  const fetchMedia = async () => {
    try {
      const res = await fetch('/api/media/list');
      if (res.ok) {
        const data = await res.json();
        setMediaList(data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMedia();
  }, []);

  const uploadFile = async (file) => {
    try {
      setUploading(true);
      const token = localStorage.getItem('token');
      const formData = new FormData();
      formData.append('file', file);
      formData.append('section', 'gallery');

      const res = await fetch('/api/media/upload', {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}` },
        body: formData
      });

      if (res.ok) {
        await fetchMedia();
      } else {
        const err = await res.json();
        alert(err.detail || "Failed to upload file.");
      }
    } catch (err) {
      console.error(err);
      alert("Connection upload error.");
    } finally {
      setUploading(false);
    }
  };

  // Drag and Drop hooks
  const handleDragOver = (e) => {
    e.preventDefault();
    setIsDragOver(true);
  };

  const handleDragLeave = () => {
    setIsDragOver(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragOver(false);
    const files = e.dataTransfer.files;
    if (files && files[0]) {
      uploadFile(files[0]);
    }
  };

  const handleFileSelect = (e) => {
    const files = e.target.files;
    if (files && files[0]) {
      uploadFile(files[0]);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this media asset permanently?")) return;
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`/api/media/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        setMediaList(prev => prev.filter(m => m.id !== id));
      } else {
        alert("Failed to delete media.");
      }
    } catch (err) {
      console.error(err);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-[50vh]">
        <Loader className="animate-spin text-[#D4A373] w-8 h-8" />
      </div>
    );
  }

  return (
    <div className="space-y-8 text-left">
      <div>
        <h2 className="font-serif text-[#D4A373] text-2xl font-bold">Media & Gallery Management</h2>
        <p className="text-text-muted text-xs mt-1">
          Upload and manage photos. Images are automatically compressed to WebP and optimized for Core Web Vitals performance.
        </p>
      </div>

      {/* Drag & Drop Zone */}
      <div 
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        className={`border-2 border-dashed rounded-lg p-10 text-center flex flex-col items-center justify-center cursor-pointer transition-colors ${
          isDragOver 
            ? 'border-[#D4A373] bg-[#D4A373]/5' 
            : 'border-white/10 hover:border-[#D4A373]/30 bg-[#121214]'
        }`}
      >
        <input 
          type="file" 
          id="mediaUploadInput" 
          className="hidden" 
          accept="image/*,video/*"
          onChange={handleFileSelect}
        />
        <label htmlFor="mediaUploadInput" className="cursor-pointer flex flex-col items-center justify-center space-y-3">
          {uploading ? (
            <Loader className="animate-spin text-[#D4A373] w-10 h-10" />
          ) : (
            <Upload className="text-[#D4A373] w-10 h-10" />
          )}
          <div>
            <p className="text-xs text-text-main font-semibold">
              {uploading ? 'Processing & Compressing Image...' : 'Drag & drop file here or click to browse'}
            </p>
            <span className="text-[10px] text-text-muted block mt-1">Supports JPEG, PNG, WEBP, and MP4</span>
          </div>
        </label>
      </div>

      {/* Gallery Grid */}
      <div className="space-y-4">
        <h4 className="font-serif text-[#D4A373] text-sm font-semibold">Gallery Items ({mediaList.length})</h4>
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-4">
          {mediaList.map(item => (
            <div 
              key={item.id} 
              className="bg-[#121214] border border-white/5 rounded overflow-hidden relative group aspect-square flex flex-col justify-between"
            >
              <img 
                src={item.image_url} 
                alt={item.filename} 
                className="w-full h-full object-cover"
                loading="lazy"
              />
              
              {/* Delete Hover Overlay */}
              <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
                <button 
                  onClick={() => handleDelete(item.id)}
                  className="bg-red-600 text-white rounded p-2 hover:bg-red-700 transition-colors"
                  title="Delete image"
                >
                  <Trash2 size={16} />
                </button>
              </div>

              {/* Tag indicator */}
              <span className="absolute bottom-1 left-1 bg-black/60 text-[8px] text-text-muted px-1 py-0.5 rounded uppercase">
                {(item.file_size / 1024).toFixed(0)}KB
              </span>
            </div>
          ))}
          {mediaList.length === 0 && (
            <div className="col-span-full py-8 text-center text-text-muted italic text-xs">
              No media uploads logged.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default MediaManager;
