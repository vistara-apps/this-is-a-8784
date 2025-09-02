import React, { useCallback } from 'react'
import { useDropzone } from 'react-dropzone'
import { Upload, Camera, AlertCircle } from 'lucide-react'

const FileUploadArea = ({ onFileSelect, variant = 'default' }) => {
  const onDrop = useCallback((acceptedFiles, rejectedFiles) => {
    if (rejectedFiles.length > 0) {
      alert('Please upload a valid image file (JPG, PNG, or WebP)')
      return
    }
    
    if (acceptedFiles.length > 0) {
      const file = acceptedFiles[0]
      const reader = new FileReader()
      reader.onload = (e) => {
        onFileSelect({
          file,
          preview: e.target.result,
          name: file.name,
          size: file.size
        })
      }
      reader.readAsDataURL(file)
    }
  }, [onFileSelect])

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'image/*': ['.jpeg', '.jpg', '.png', '.webp']
    },
    maxFiles: 1,
    maxSize: 10 * 1024 * 1024 // 10MB
  })

  if (variant === 'dragAndDrop') {
    return (
      <div
        {...getRootProps()}
        className={`border-2 border-dashed rounded-lg p-8 text-center cursor-pointer transition-all ${
          isDragActive
            ? 'border-primary bg-blue-50'
            : 'border-gray-300 hover:border-primary hover:bg-gray-50'
        }`}
      >
        <input {...getInputProps()} />
        <div className="flex flex-col items-center space-y-4">
          <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center">
            <Upload className="w-8 h-8 text-gray-400" />
          </div>
          <div>
            <p className="text-lg font-medium text-gray-900">
              {isDragActive ? 'Drop your photo here' : 'Upload your hair photo'}
            </p>
            <p className="text-sm text-gray-500 mt-1">
              Drag and drop, or click to browse
            </p>
          </div>
          <div className="flex items-center space-x-2 text-xs text-gray-400">
            <AlertCircle className="w-4 h-4" />
            <span>JPG, PNG, or WebP up to 10MB</span>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div
      {...getRootProps()}
      className={`border-2 border-dashed rounded-lg p-6 text-center cursor-pointer transition-all ${
        isDragActive
          ? 'border-primary bg-blue-50'
          : 'border-gray-300 hover:border-primary hover:bg-gray-50'
      }`}
    >
      <input {...getInputProps()} />
      <Camera className="w-8 h-8 text-gray-400 mx-auto mb-2" />
      <p className="text-sm font-medium text-gray-900">
        {isDragActive ? 'Drop here' : 'Upload Photo'}
      </p>
      <p className="text-xs text-gray-500">Click or drag to upload</p>
    </div>
  )
}

export default FileUploadArea