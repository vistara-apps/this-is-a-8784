import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useUser } from '../contexts/UserContext'
import { useAnalysis } from '../contexts/AnalysisContext'
import { analyzeHairPhoto, generateRecommendations } from '../services/aiService'
import FileUploadArea from '../components/FileUploadArea'
import ResultCard from '../components/ResultCard'
import RecommendationItem from '../components/RecommendationItem'
import CTAButton from '../components/CTAButton'
import { Camera, Loader, AlertCircle } from 'lucide-react'

const AnalysisPage = () => {
  const { user, hasActiveSubscription } = useUser()
  const { addAnalysisReport, currentAnalysis, loading, setLoading } = useAnalysis()
  const [uploadedImage, setUploadedImage] = useState(null)
  const [analysisResult, setAnalysisResult] = useState(null)
  const [recommendations, setRecommendations] = useState(null)
  const [step, setStep] = useState('upload') // 'upload', 'analyzing', 'results', 'payment'
  const [error, setError] = useState('')
  const navigate = useNavigate()

  const handleFileSelect = (imageData) => {
    setUploadedImage(imageData)
    setError('')
  }

  const handleAnalyze = async () => {
    if (!uploadedImage) {
      setError('Please upload a photo first')
      return
    }

    setLoading(true)
    setStep('analyzing')
    setError('')

    try {
      // Analyze the photo
      const analysis = await analyzeHairPhoto(uploadedImage.preview)
      
      // Create analysis report
      const report = {
        userId: user.userId,
        imageUrl: uploadedImage.preview,
        estimatedLossPercentage: analysis.estimatedLossPercentage,
        norwoodStage: analysis.norwoodStage,
        analysis: analysis.analysis
      }

      // Add to context
      const savedReport = addAnalysisReport(report)
      setAnalysisResult(savedReport)

      // Generate recommendations
      const recs = await generateRecommendations(analysis)
      setRecommendations(recs)

      setStep('results')
    } catch (err) {
      setError('Analysis failed. Please try again.')
      setStep('upload')
    } finally {
      setLoading(false)
    }
  }

  const handlePayment = () => {
    // In a real app, this would integrate with Stripe
    // For demo, we'll simulate payment success
    navigate('/pricing')
  }

  if (!user) {
    navigate('/auth')
    return null
  }

  if (step === 'analyzing') {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="max-w-md mx-auto text-center">
          <div className="w-20 h-20 bg-primary rounded-full flex items-center justify-center mx-auto mb-6">
            <Loader className="w-10 h-10 text-white animate-spin" />
          </div>
          <h2 className="text-2xl font-bold text-textPrimary mb-4">
            Analyzing Your Hair Photo
          </h2>
          <p className="text-gray-600">
            Our AI is examining your photo to provide detailed hair loss assessment...
          </p>
          <div className="mt-8 bg-surface rounded-lg p-6 shadow-card">
            <div className="flex items-center justify-between mb-4">
              <span className="text-sm text-gray-600">Progress</span>
              <span className="text-sm font-medium text-primary">AI Processing</span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div className="bg-primary h-2 rounded-full w-3/4 animate-pulse"></div>
            </div>
          </div>
        </div>
      </div>
    )
  }

  if (step === 'results' && analysisResult) {
    return (
      <div className="min-h-screen bg-background py-12">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-8">
            <h1 className="text-4xl font-bold text-textPrimary mb-4">
              Your Hair Analysis Results
            </h1>
            <p className="text-xl text-gray-600">
              Comprehensive assessment and personalized recommendations
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-12">
            <ResultCard variant="analysis" data={analysisResult} />
            
            <div className="bg-surface rounded-lg shadow-card p-6">
              <h3 className="text-xl font-semibold text-textPrimary mb-4">
                Analysis Summary
              </h3>
              <div className="space-y-4">
                <div className="flex justify-between items-center py-2 border-b">
                  <span className="text-gray-600">Hair Loss Percentage</span>
                  <span className="font-semibold text-primary">
                    {analysisResult.estimatedLossPercentage}%
                  </span>
                </div>
                <div className="flex justify-between items-center py-2 border-b">
                  <span className="text-gray-600">Norwood Stage</span>
                  <span className="font-semibold text-accent">
                    {analysisResult.norwoodStage}
                  </span>
                </div>
                <div className="flex justify-between items-center py-2">
                  <span className="text-gray-600">Severity Level</span>
                  <span className="font-semibold text-gray-800">
                    {analysisResult.estimatedLossPercentage < 25 ? 'Mild' : 
                     analysisResult.estimatedLossPercentage < 50 ? 'Moderate' : 'Advanced'}
                  </span>
                </div>
              </div>
              
              <div className="mt-6 p-4 bg-blue-50 rounded-lg">
                <p className="text-sm text-blue-800">
                  <strong>Note:</strong> This analysis is for informational purposes only. 
                  Consult with a dermatologist or hair specialist for professional medical advice.
                </p>
              </div>
            </div>
          </div>

          {/* Recommendations Section */}
          {recommendations && (hasActiveSubscription || user.subscriptionStatus === 'trial') ? (
            <div>
              <h2 className="text-3xl font-bold text-textPrimary mb-8 text-center">
                Personalized Recommendations
              </h2>
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                <RecommendationItem
                  variant="nutrition"
                  title={recommendations.nutrition.title}
                  description={recommendations.nutrition.description}
                  items={recommendations.nutrition.items}
                />
                <RecommendationItem
                  variant="medication"
                  title={recommendations.medication.title}
                  description={recommendations.medication.description}
                  items={recommendations.medication.items}
                />
                <RecommendationItem
                  variant="scalpCare"
                  title={recommendations.scalpCare.title}
                  description={recommendations.scalpCare.description}
                  items={recommendations.scalpCare.items}
                />
              </div>
            </div>
          ) : (
            <div className="bg-surface rounded-lg shadow-card p-8 text-center">
              <AlertCircle className="w-16 h-16 text-yellow-500 mx-auto mb-4" />
              <h3 className="text-2xl font-bold text-textPrimary mb-4">
                Unlock Personalized Recommendations
              </h3>
              <p className="text-gray-600 mb-6 max-w-2xl mx-auto">
                Get detailed, personalized recommendations for nutrition, treatments, and scalp care 
                tailored specifically to your hair loss stage and condition.
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <CTAButton onClick={handlePayment}>
                  Subscribe for $9.99/month
                </CTAButton>
                <CTAButton variant="outline" onClick={handlePayment}>
                  One-time Analysis $1.99
                </CTAButton>
              </div>
            </div>
          )}

          <div className="mt-12 flex justify-center space-x-4">
            <CTAButton 
              variant="outline" 
              onClick={() => {
                setStep('upload')
                setUploadedImage(null)
                setAnalysisResult(null)
                setRecommendations(null)
              }}
            >
              New Analysis
            </CTAButton>
            <CTAButton onClick={() => navigate('/progress')}>
              Track Progress
            </CTAButton>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background py-12">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <div className="w-20 h-20 bg-gradient-to-r from-primary to-accent rounded-full flex items-center justify-center mx-auto mb-6">
            <Camera className="w-10 h-10 text-white" />
          </div>
          <h1 className="text-4xl font-bold text-textPrimary mb-4">
            Hair Loss Analysis
          </h1>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto">
            Upload a clear photo of your head to get an instant AI-powered analysis of your hair loss stage and personalized recommendations.
          </p>
        </div>

        <div className="max-w-2xl mx-auto">
          <div className="bg-surface rounded-lg shadow-card p-8 mb-8">
            <h2 className="text-2xl font-semibold text-textPrimary mb-6">
              Upload Your Photo
            </h2>
            
            <FileUploadArea 
              variant="dragAndDrop"
              onFileSelect={handleFileSelect}
            />

            {uploadedImage && (
              <div className="mt-6">
                <h3 className="text-lg font-medium text-textPrimary mb-3">
                  Preview
                </h3>
                <div className="relative">
                  <img 
                    src={uploadedImage.preview} 
                    alt="Uploaded hair photo" 
                    className="w-full h-64 object-cover rounded-lg"
                  />
                  <div className="absolute top-2 right-2 bg-accent text-white px-2 py-1 rounded text-sm">
                    Ready for analysis
                  </div>
                </div>
                <div className="mt-3 text-sm text-gray-600">
                  File: {uploadedImage.name} ({(uploadedImage.size / 1024 / 1024).toFixed(2)} MB)
                </div>
              </div>
            )}

            {error && (
              <div className="mt-4 bg-red-50 border border-red-200 rounded-lg p-3">
                <p className="text-sm text-red-600">{error}</p>
              </div>
            )}

            <div className="mt-8">
              <CTAButton 
                onClick={handleAnalyze}
                disabled={!uploadedImage || loading}
                className="w-full"
              >
                {loading ? 'Analyzing...' : 'Analyze My Hair'}
              </CTAButton>
            </div>
          </div>

          {/* Tips Section */}
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-6">
            <h3 className="text-lg font-semibold text-blue-900 mb-3">
              Tips for Best Results
            </h3>
            <ul className="space-y-2 text-sm text-blue-800">
              <li>• Take the photo in good natural lighting</li>
              <li>• Ensure your hair is clean and dry</li>
              <li>• Capture the top and crown area clearly</li>
              <li>• Keep the background simple and uncluttered</li>
              <li>• Avoid wearing hats or using hair products</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  )
}

export default AnalysisPage