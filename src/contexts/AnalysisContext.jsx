import React, { createContext, useContext, useState, useEffect } from 'react'
import { useUser } from './UserContext'
import { analysisService, progressService } from '../services/supabaseService'
import storageService, { BUCKET_ANALYSIS_PHOTOS, BUCKET_PROGRESS_PHOTOS } from '../services/storageService'

const AnalysisContext = createContext()

export const useAnalysis = () => {
  const context = useContext(AnalysisContext)
  if (!context) {
    throw new Error('useAnalysis must be used within an AnalysisProvider')
  }
  return context
}

export const AnalysisProvider = ({ children }) => {
  const { user, isAuthenticated } = useUser()
  const [analysisReports, setAnalysisReports] = useState([])
  const [progressPhotos, setProgressPhotos] = useState([])
  const [currentAnalysis, setCurrentAnalysis] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  // Load user data when authenticated
  useEffect(() => {
    if (isAuthenticated && user) {
      loadUserData(user.userId)
    } else {
      // Clear data when user logs out
      setAnalysisReports([])
      setProgressPhotos([])
      setCurrentAnalysis(null)
    }
  }, [isAuthenticated, user])

  /**
   * Load user analysis reports and progress photos
   * @param {string} userId - User ID
   */
  const loadUserData = async (userId) => {
    try {
      setLoading(true)
      setError(null)
      
      // Load analysis reports
      const reports = await analysisService.getUserAnalysisReports(userId)
      if (reports && reports.length > 0) {
        // Transform data to match expected format
        const formattedReports = reports.map(report => ({
          reportId: report.id,
          userId: report.user_id,
          imageUrl: report.image_url,
          estimatedLossPercentage: report.estimated_loss_percentage,
          norwoodStage: report.norwood_stage,
          analysis: report.analysis,
          recommendations: report.recommendations,
          analysisTimestamp: report.created_at
        }))
        
        setAnalysisReports(formattedReports)
        setCurrentAnalysis(formattedReports[0])
      }
      
      // Load progress photos
      const photos = await progressService.getUserProgressPhotos(userId)
      if (photos && photos.length > 0) {
        // Transform data to match expected format
        const formattedPhotos = photos.map(photo => ({
          photoId: photo.id,
          userId: photo.user_id,
          imageUrl: photo.image_url,
          uploadTimestamp: photo.created_at
        }))
        
        setProgressPhotos(formattedPhotos)
      }
    } catch (err) {
      console.error('Error loading user data:', err)
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  /**
   * Add a new analysis report
   * @param {Object} report - Analysis report data
   * @returns {Promise<Object>} Saved report
   */
  const addAnalysisReport = async (report) => {
    try {
      setLoading(true)
      setError(null)
      
      if (!user) {
        throw new Error('User not authenticated')
      }
      
      // Upload image to storage if it's a base64 string
      let imageUrl = report.imageUrl
      if (typeof report.imageUrl === 'string' && report.imageUrl.startsWith('data:')) {
        const uploadResult = await storageService.uploadAnalysisPhoto(report.imageUrl, user.userId)
        imageUrl = uploadResult.url
      }
      
      // Save report to database
      const savedReport = await analysisService.saveAnalysisReport({
        ...report,
        imageUrl,
        userId: user.userId
      })
      
      // Transform to expected format
      const formattedReport = {
        reportId: savedReport.id,
        userId: savedReport.user_id,
        imageUrl: savedReport.image_url,
        estimatedLossPercentage: savedReport.estimated_loss_percentage,
        norwoodStage: savedReport.norwood_stage,
        analysis: savedReport.analysis,
        recommendations: savedReport.recommendations,
        analysisTimestamp: savedReport.created_at
      }
      
      // Update state
      setAnalysisReports(prev => [formattedReport, ...prev])
      setCurrentAnalysis(formattedReport)
      
      return formattedReport
    } catch (err) {
      console.error('Error adding analysis report:', err)
      setError(err.message)
      
      // Fallback to local storage for demo/development
      const newReport = {
        ...report,
        reportId: Date.now().toString(),
        analysisTimestamp: new Date().toISOString()
      }
      setAnalysisReports(prev => [newReport, ...prev])
      setCurrentAnalysis(newReport)
      
      return newReport
    } finally {
      setLoading(false)
    }
  }

  /**
   * Add a new progress photo
   * @param {Object} photo - Progress photo data
   * @returns {Promise<Object>} Saved photo
   */
  const addProgressPhoto = async (photo) => {
    try {
      setLoading(true)
      setError(null)
      
      if (!user) {
        throw new Error('User not authenticated')
      }
      
      // Upload image to storage if it's a base64 string
      let imageUrl = photo.imageUrl
      if (typeof photo.imageUrl === 'string' && photo.imageUrl.startsWith('data:')) {
        const uploadResult = await storageService.uploadProgressPhoto(photo.imageUrl, user.userId)
        imageUrl = uploadResult.url
      }
      
      // Save photo to database
      const savedPhoto = await progressService.saveProgressPhoto({
        ...photo,
        imageUrl,
        userId: user.userId
      })
      
      // Transform to expected format
      const formattedPhoto = {
        photoId: savedPhoto.id,
        userId: savedPhoto.user_id,
        imageUrl: savedPhoto.image_url,
        uploadTimestamp: savedPhoto.created_at
      }
      
      // Update state
      setProgressPhotos(prev => [formattedPhoto, ...prev])
      
      return formattedPhoto
    } catch (err) {
      console.error('Error adding progress photo:', err)
      setError(err.message)
      
      // Fallback to local storage for demo/development
      const newPhoto = {
        ...photo,
        photoId: Date.now().toString(),
        uploadTimestamp: new Date().toISOString()
      }
      setProgressPhotos(prev => [newPhoto, ...prev])
      
      return newPhoto
    } finally {
      setLoading(false)
    }
  }

  /**
   * Delete a progress photo
   * @param {string} photoId - Photo ID to delete
   * @returns {Promise<boolean>} Success status
   */
  const deleteProgressPhoto = async (photoId) => {
    try {
      setLoading(true)
      setError(null)
      
      if (!user) {
        throw new Error('User not authenticated')
      }
      
      // Find the photo to get its URL
      const photoToDelete = progressPhotos.find(p => p.photoId === photoId)
      if (!photoToDelete) {
        throw new Error('Photo not found')
      }
      
      // Delete from database
      await progressService.deleteProgressPhoto(photoId)
      
      // Delete from storage if it's a Supabase URL
      if (photoToDelete.imageUrl && photoToDelete.imageUrl.includes('supabase')) {
        // Extract path from URL
        const url = new URL(photoToDelete.imageUrl)
        const path = url.pathname.split('/').slice(-2).join('/')
        await storageService.deletePhoto(BUCKET_PROGRESS_PHOTOS, path)
      }
      
      // Update state
      setProgressPhotos(prev => prev.filter(p => p.photoId !== photoId))
      
      return true
    } catch (err) {
      console.error('Error deleting progress photo:', err)
      setError(err.message)
      throw err
    } finally {
      setLoading(false)
    }
  }

  /**
   * Get the latest analysis report
   * @returns {Object|null} Latest analysis report
   */
  const getLatestAnalysis = () => {
    return analysisReports[0] || null
  }

  /**
   * Get analysis report by ID
   * @param {string} reportId - Report ID
   * @returns {Object|null} Analysis report
   */
  const getAnalysisById = (reportId) => {
    return analysisReports.find(report => report.reportId === reportId) || null
  }

  /**
   * Compare two analysis reports to track progress
   * @param {string} currentReportId - Current report ID
   * @param {string} previousReportId - Previous report ID to compare with
   * @returns {Object|null} Comparison results
   */
  const compareAnalysisReports = (currentReportId, previousReportId) => {
    const currentReport = getAnalysisById(currentReportId)
    const previousReport = getAnalysisById(previousReportId)
    
    if (!currentReport || !previousReport) {
      return null
    }
    
    const lossPercentageDiff = previousReport.estimatedLossPercentage - currentReport.estimatedLossPercentage
    const isImprovement = lossPercentageDiff > 0
    
    return {
      lossPercentageDiff,
      isImprovement,
      percentageChange: Math.abs(lossPercentageDiff).toFixed(1),
      stageChange: previousReport.norwoodStage !== currentReport.norwoodStage,
      previousStage: previousReport.norwoodStage,
      currentStage: currentReport.norwoodStage,
      summary: isImprovement 
        ? `Improvement of ${Math.abs(lossPercentageDiff).toFixed(1)}% in hair density`
        : lossPercentageDiff < 0
          ? `Decline of ${Math.abs(lossPercentageDiff).toFixed(1)}% in hair density`
          : 'No significant change in hair density'
    }
  }

  const value = {
    analysisReports,
    progressPhotos,
    currentAnalysis,
    loading,
    error,
    setLoading,
    addAnalysisReport,
    addProgressPhoto,
    deleteProgressPhoto,
    getLatestAnalysis,
    getAnalysisById,
    compareAnalysisReports,
    refreshData: () => user && loadUserData(user.userId)
  }

  return (
    <AnalysisContext.Provider value={value}>
      {children}
    </AnalysisContext.Provider>
  )
}
