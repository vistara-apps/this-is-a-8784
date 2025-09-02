import React, { useState } from 'react'
import { useAnalysis } from '../contexts/AnalysisContext'
import { useUser } from '../contexts/UserContext'
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'
import { format, parseISO } from 'date-fns'
import FileUploadArea from '../components/FileUploadArea'
import ResultCard from '../components/ResultCard'
import CTAButton from '../components/CTAButton'
import { TrendingUp, Camera, Calendar, Plus, BarChart3 } from 'lucide-react'

const ProgressPage = () => {
  const { user } = useUser()
  const { analysisReports, progressPhotos, addProgressPhoto } = useAnalysis()
  const [showUpload, setShowUpload] = useState(false)
  const [uploadedImage, setUploadedImage] = useState(null)

  const handleFileSelect = (imageData) => {
    setUploadedImage(imageData)
  }

  const handleSaveProgress = () => {
    if (uploadedImage && user) {
      const progressPhoto = {
        userId: user.userId,
        imageUrl: uploadedImage.preview,
        uploadTimestamp: new Date().toISOString()
      }
      
      addProgressPhoto(progressPhoto)
      setUploadedImage(null)
      setShowUpload(false)
    }
  }

  // Prepare chart data from analysis reports
  const chartData = analysisReports
    .sort((a, b) => new Date(a.analysisTimestamp) - new Date(b.analysisTimestamp))
    .map((report, index) => ({
      date: format(parseISO(report.analysisTimestamp), 'MMM dd'),
      hairLoss: report.estimatedLossPercentage,
      analysis: index + 1
    }))

  const latestAnalysis = analysisReports[0]
  const previousAnalysis = analysisReports[1]
  const improvement = latestAnalysis && previousAnalysis ? 
    previousAnalysis.estimatedLossPercentage - latestAnalysis.estimatedLossPercentage : 0

  return (
    <div className="min-h-screen bg-background py-12">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <div className="w-20 h-20 bg-gradient-to-r from-accent to-primary rounded-full flex items-center justify-center mx-auto mb-6">
            <TrendingUp className="w-10 h-10 text-white" />
          </div>
          <h1 className="text-4xl font-bold text-textPrimary mb-4">
            Progress Tracking
          </h1>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto">
            Monitor your hair regrowth journey with visual comparisons and detailed analytics over time.
          </p>
        </div>

        {/* Stats Overview */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
          <div className="bg-surface rounded-lg shadow-card p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-textPrimary">Total Analyses</h3>
              <BarChart3 className="w-6 h-6 text-primary" />
            </div>
            <p className="text-3xl font-bold text-primary">{analysisReports.length}</p>
            <p className="text-sm text-gray-600 mt-1">Completed assessments</p>
          </div>

          <div className="bg-surface rounded-lg shadow-card p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-textPrimary">Progress Photos</h3>
              <Camera className="w-6 h-6 text-accent" />
            </div>
            <p className="text-3xl font-bold text-accent">{progressPhotos.length}</p>
            <p className="text-sm text-gray-600 mt-1">Photos uploaded</p>
          </div>

          <div className="bg-surface rounded-lg shadow-card p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-textPrimary">Change</h3>
              <TrendingUp className={`w-6 h-6 ${improvement >= 0 ? 'text-green-500' : 'text-red-500'}`} />
            </div>
            <p className={`text-3xl font-bold ${improvement >= 0 ? 'text-green-500' : 'text-red-500'}`}>
              {improvement > 0 ? '+' : ''}{improvement.toFixed(1)}%
            </p>
            <p className="text-sm text-gray-600 mt-1">
              {improvement >= 0 ? 'Improvement' : 'Change'} from last analysis
            </p>
          </div>
        </div>

        {/* Progress Chart */}
        {chartData.length > 1 && (
          <div className="bg-surface rounded-lg shadow-card p-6 mb-8">
            <h2 className="text-2xl font-semibold text-textPrimary mb-6">
              Hair Loss Trend
            </h2>
            <div className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="date" />
                  <YAxis 
                    domain={[0, 100]}
                    tickFormatter={(value) => `${value}%`}
                  />
                  <Tooltip 
                    formatter={(value) => [`${value}%`, 'Hair Loss']}
                    labelFormatter={(label) => `Date: ${label}`}
                  />
                  <Line 
                    type="monotone" 
                    dataKey="hairLoss" 
                    stroke="hsl(200, 80%, 50%)" 
                    strokeWidth={3}
                    dot={{ fill: "hsl(200, 80%, 50%)", strokeWidth: 2, r: 6 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>
        )}

        {/* Progress Photos Section */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
          <div>
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-semibold text-textPrimary">
                Progress Photos
              </h2>
              <CTAButton
                onClick={() => setShowUpload(true)}
                className="flex items-center space-x-2"
              >
                <Plus className="w-4 h-4" />
                <span>Add Photo</span>
              </CTAButton>
            </div>

            {showUpload && (
              <div className="bg-surface rounded-lg shadow-card p-6 mb-6">
                <h3 className="text-lg font-semibold text-textPrimary mb-4">
                  Upload New Progress Photo
                </h3>
                
                <FileUploadArea onFileSelect={handleFileSelect} />

                {uploadedImage && (
                  <div className="mt-4">
                    <img 
                      src={uploadedImage.preview} 
                      alt="Progress photo preview" 
                      className="w-full h-48 object-cover rounded-lg mb-3"
                    />
                    <div className="flex space-x-3">
                      <CTAButton onClick={handleSaveProgress}>
                        Save Progress Photo
                      </CTAButton>
                      <CTAButton 
                        variant="outline"
                        onClick={() => {
                          setShowUpload(false)
                          setUploadedImage(null)
                        }}
                      >
                        Cancel
                      </CTAButton>
                    </div>
                  </div>
                )}
              </div>
            )}

            <ResultCard variant="progress" data={progressPhotos} />
          </div>

          {/* Analysis History */}
          <div>
            <h2 className="text-2xl font-semibold text-textPrimary mb-6">
              Analysis History
            </h2>
            
            <div className="space-y-4">
              {analysisReports.length > 0 ? (
                analysisReports.map((report) => (
                  <div key={report.reportId} className="bg-surface rounded-lg shadow-card p-4">
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center space-x-2">
                        <Calendar className="w-4 h-4 text-gray-500" />
                        <span className="text-sm text-gray-600">
                          {format(parseISO(report.analysisTimestamp), 'PPp')}
                        </span>
                      </div>
                      <div className="text-right">
                        <span className="text-lg font-semibold text-primary">
                          {report.estimatedLossPercentage}%
                        </span>
                        <span className="text-sm text-gray-500 block">
                          Stage {report.norwoodStage}
                        </span>
                      </div>
                    </div>
                    
                    {report.imageUrl && (
                      <img 
                        src={report.imageUrl} 
                        alt="Analysis photo" 
                        className="w-full h-32 object-cover rounded-lg"
                      />
                    )}
                  </div>
                ))
              ) : (
                <div className="bg-surface rounded-lg shadow-card p-8 text-center">
                  <BarChart3 className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                  <h3 className="text-lg font-semibold text-textPrimary mb-2">
                    No Analysis History Yet
                  </h3>
                  <p className="text-gray-600 mb-4">
                    Complete your first hair analysis to start tracking progress
                  </p>
                  <CTAButton onClick={() => window.location.href = '/analysis'}>
                    Get Your First Analysis
                  </CTAButton>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Tips for Progress Tracking */}
        <div className="bg-green-50 border border-green-200 rounded-lg p-6">
          <h3 className="text-lg font-semibold text-green-900 mb-3">
            Progress Tracking Tips
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <ul className="space-y-2 text-sm text-green-800">
              <li>• Take photos at the same time of day</li>
              <li>• Use consistent lighting conditions</li>
              <li>• Maintain the same camera angle and distance</li>
            </ul>
            <ul className="space-y-2 text-sm text-green-800">
              <li>• Upload photos monthly for best tracking</li>
              <li>• Note any treatment changes in your routine</li>
              <li>• Be patient - results typically show after 3-6 months</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  )
}

export default ProgressPage