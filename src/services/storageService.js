import { supabase } from './supabaseService'

// Constants for storage buckets
const BUCKET_ANALYSIS_PHOTOS = 'analysis-photos'
const BUCKET_PROGRESS_PHOTOS = 'progress-photos'
const BUCKET_PROFILE_PHOTOS = 'profile-photos'

// Storage service for handling image uploads and retrievals
const storageService = {
  // Upload an analysis photo
  async uploadAnalysisPhoto(file, userId) {
    try {
      // Convert file to Blob if it's a base64 string
      let fileToUpload = file
      if (typeof file === 'string' && file.startsWith('data:')) {
        const res = await fetch(file)
        fileToUpload = await res.blob()
      }
      
      const fileExt = fileToUpload.name?.split('.').pop() || 'jpg'
      const fileName = `${userId}_${Date.now()}.${fileExt}`
      const filePath = `${userId}/${fileName}`
      
      const { data, error } = await supabase.storage
        .from(BUCKET_ANALYSIS_PHOTOS)
        .upload(filePath, fileToUpload, {
          cacheControl: '3600',
          upsert: false
        })
      
      if (error) throw error
      
      // Get public URL for the uploaded file
      const { data: { publicUrl } } = supabase.storage
        .from(BUCKET_ANALYSIS_PHOTOS)
        .getPublicUrl(filePath)
      
      return { path: filePath, url: publicUrl }
    } catch (error) {
      console.error('Error uploading analysis photo:', error)
      throw error
    }
  },
  
  // Upload a progress photo
  async uploadProgressPhoto(file, userId) {
    try {
      // Convert file to Blob if it's a base64 string
      let fileToUpload = file
      if (typeof file === 'string' && file.startsWith('data:')) {
        const res = await fetch(file)
        fileToUpload = await res.blob()
      }
      
      const fileExt = fileToUpload.name?.split('.').pop() || 'jpg'
      const fileName = `${userId}_${Date.now()}.${fileExt}`
      const filePath = `${userId}/${fileName}`
      
      const { data, error } = await supabase.storage
        .from(BUCKET_PROGRESS_PHOTOS)
        .upload(filePath, fileToUpload, {
          cacheControl: '3600',
          upsert: false
        })
      
      if (error) throw error
      
      // Get public URL for the uploaded file
      const { data: { publicUrl } } = supabase.storage
        .from(BUCKET_PROGRESS_PHOTOS)
        .getPublicUrl(filePath)
      
      return { path: filePath, url: publicUrl }
    } catch (error) {
      console.error('Error uploading progress photo:', error)
      throw error
    }
  },
  
  // Upload a profile photo
  async uploadProfilePhoto(file, userId) {
    try {
      // Convert file to Blob if it's a base64 string
      let fileToUpload = file
      if (typeof file === 'string' && file.startsWith('data:')) {
        const res = await fetch(file)
        fileToUpload = await res.blob()
      }
      
      const fileExt = fileToUpload.name?.split('.').pop() || 'jpg'
      const fileName = `${userId}.${fileExt}`
      
      const { data, error } = await supabase.storage
        .from(BUCKET_PROFILE_PHOTOS)
        .upload(fileName, fileToUpload, {
          cacheControl: '3600',
          upsert: true // Overwrite existing profile photo
        })
      
      if (error) throw error
      
      // Get public URL for the uploaded file
      const { data: { publicUrl } } = supabase.storage
        .from(BUCKET_PROFILE_PHOTOS)
        .getPublicUrl(fileName)
      
      return { path: fileName, url: publicUrl }
    } catch (error) {
      console.error('Error uploading profile photo:', error)
      throw error
    }
  },
  
  // Delete a photo from storage
  async deletePhoto(bucket, path) {
    try {
      const { error } = await supabase.storage
        .from(bucket)
        .remove([path])
      
      if (error) throw error
      return true
    } catch (error) {
      console.error(`Error deleting photo from ${bucket}:`, error)
      throw error
    }
  },
  
  // Get a signed URL for a private file (time-limited access)
  async getSignedUrl(bucket, path, expiresIn = 60) {
    try {
      const { data, error } = await supabase.storage
        .from(bucket)
        .createSignedUrl(path, expiresIn)
      
      if (error) throw error
      return data.signedUrl
    } catch (error) {
      console.error('Error getting signed URL:', error)
      throw error
    }
  },
  
  // Get a public URL for a file
  getPublicUrl(bucket, path) {
    const { data } = supabase.storage
      .from(bucket)
      .getPublicUrl(path)
    
    return data.publicUrl
  }
}

export default storageService
export { BUCKET_ANALYSIS_PHOTOS, BUCKET_PROGRESS_PHOTOS, BUCKET_PROFILE_PHOTOS }

