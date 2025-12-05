import React, { useState, useRef } from 'react';
import { Upload, X, Music, Check } from 'lucide-react';

function FileUpload({ onFilesUploaded }) {
  const [dragActive, setDragActive] = useState(false);
  const [uploadedFiles, setUploadedFiles] = useState([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const fileInputRef = useRef(null);

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFiles(e.dataTransfer.files);
    }
  };

  const handleChange = (e) => {
    e.preventDefault();
    if (e.target.files && e.target.files[0]) {
      handleFiles(e.target.files);
    }
  };

  const handleFiles = async (files) => {
    setIsProcessing(true);
    const fileArray = Array.from(files);
    const audioFiles = fileArray.filter(file => file.type.startsWith('audio/'));

    const processedFiles = await Promise.all(
      audioFiles.map(async (file, index) => {
        return new Promise((resolve) => {
          const audio = new Audio();
          const objectUrl = URL.createObjectURL(file);
          
          audio.addEventListener('loadedmetadata', () => {
            // Extract metadata from file
            const track = {
              id: Date.now() + index,
              title: file.name.replace(/\.[^/.]+$/, ""), // Remove extension
              artist: "Unknown Artist",
              album: "Unknown Album",
              duration: Math.floor(audio.duration),
              audioUrl: objectUrl,
              cover: "https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=300&h=300&fit=crop",
              file: file
            };
            resolve(track);
          });

          audio.src = objectUrl;
        });
      })
    );

    setUploadedFiles(prev => [...prev, ...processedFiles]);
    setIsProcessing(false);
    
    if (onFilesUploaded) {
      onFilesUploaded(processedFiles);
    }
  };

  const removeFile = (fileId) => {
    setUploadedFiles(prev => prev.filter(f => f.id !== fileId));
  };

  const onButtonClick = () => {
    fileInputRef.current.click();
  };

  return (
    <div className="w-full">
      {/* Upload Area */}
      <div
        className={`relative border-2 border-dashed rounded-lg p-8 text-center transition ${
          dragActive 
            ? 'border-purple-500 bg-purple-500 bg-opacity-10' 
            : 'border-gray-600 hover:border-purple-500'
        }`}
        onDragEnter={handleDrag}
        onDragLeave={handleDrag}
        onDragOver={handleDrag}
        onDrop={handleDrop}
      >
        <input
          ref={fileInputRef}
          type="file"
          multiple
          accept="audio/*"
          onChange={handleChange}
          className="hidden"
        />
        
        <Upload className="w-16 h-16 mx-auto mb-4 text-purple-400" />
        <h3 className="text-xl font-semibold mb-2">Upload Your Music</h3>
        <p className="text-gray-400 mb-4">
          Drag and drop audio files here, or click to browse
        </p>
        <button
          onClick={onButtonClick}
          className="bg-purple-600 hover:bg-purple-700 px-6 py-2 rounded-full transition"
        >
          Choose Files
        </button>
        <p className="text-sm text-gray-500 mt-4">
          Supported formats: MP3, WAV, OGG, M4A
        </p>
      </div>

      {/* Processing Indicator */}
      {isProcessing && (
        <div className="mt-4 text-center">
          <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-purple-500"></div>
          <p className="mt-2 text-gray-400">Processing files...</p>
        </div>
      )}

      {/* Uploaded Files List */}
      {uploadedFiles.length > 0 && (
        <div className="mt-6">
          <h4 className="text-lg font-semibold mb-3 flex items-center gap-2">
            <Check className="w-5 h-5 text-green-500" />
            Uploaded Files ({uploadedFiles.length})
          </h4>
          <div className="space-y-2">
            {uploadedFiles.map(file => (
              <div
                key={file.id}
                className="flex items-center gap-3 bg-white bg-opacity-5 p-3 rounded-lg"
              >
                <Music className="w-10 h-10 text-purple-400" />
                <div className="flex-1 min-w-0">
                  <p className="font-semibold truncate">{file.title}</p>
                  <p className="text-sm text-gray-400">
                    {Math.floor(file.duration / 60)}:{(file.duration % 60).toString().padStart(2, '0')}
                  </p>
                </div>
                <button
                  onClick={() => removeFile(file.id)}
                  className="p-2 hover:bg-red-600 rounded-full transition"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export default FileUpload;