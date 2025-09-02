import React, { createContext, useContext, useState } from 'react'

const AnalysisContext = createContext()

export const useAnalysis = () => {
  const context = useContext(AnalysisContext)
  if (!context) {
    throw new Error('useAnalysis must be used within an AnalysisProvider')
  }
  return context
}

export const AnalysisProvider = ({ children }) => {
  const [analysisReports, setAnalysisReports] = useState([])
  const [progressPhotos, setProgressPhotos] = useState([])
  const [currentAnalysis, setCurrentAnalysis] = useState(null)
  const [loading, setLoading] = useState(false)

  const addAnalysisReport = (report) => {
    const newReport = {
      ...report,
      reportId: Date.now().toString(),
      analysisTimestamp: new Date().toISOString()
    }
    setAnalysisReports(prev => [newReport, ...prev])
    setCurrentAnalysis(newReport)
    return newReport
  }

  const addProgressPhoto = (photo) => {
    const newPhoto = {
      ...photo,
      photoId: Date.now().toString(),
      uploadTimestamp: new Date().toISOString()
    }
    setProgressPhotos(prev => [newPhoto, ...prev])
    return newPhoto
  }

  const getLatestAnalysis = () => {
    return analysisReports[0] || null
  }

  const value = {
    analysisReports,
    progressPhotos,
    currentAnalysis,
    loading,
    setLoading,
    addAnalysisReport,
    addProgressPhoto,
    getLatestAnalysis
  }

  return (
    <AnalysisContext.Provider value={value}>
      {children}
    </AnalysisContext.Provider>
  )
}