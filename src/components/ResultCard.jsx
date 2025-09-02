import React from 'react'
import { Calendar, TrendingUp, Info } from 'lucide-react'
import { format } from 'date-fns'

const ResultCard = ({ variant, data }) => {
  if (variant === 'analysis') {
    return (
      <div className="bg-surface rounded-lg shadow-card p-6 animate-slide-up">
        <div className="flex items-start justify-between mb-4">
          <div>
            <h3 className="text-xl font-semibold text-textPrimary">Analysis Results</h3>
            <p className="text-sm text-gray-500 flex items-center mt-1">
              <Calendar className="w-4 h-4 mr-1" />
              {format(new Date(data.analysisTimestamp), 'PPp')}
            </p>
          </div>
          <div className="flex items-center space-x-2">
            <div className="text-right">
              <p className="text-2xl font-bold text-primary">{data.estimatedLossPercentage}%</p>
              <p className="text-sm text-gray-500">Hair Loss</p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4 mb-6">
          <div className="bg-gray-50 rounded-lg p-4">
            <h4 className="font-medium text-gray-900">Norwood Stage</h4>
            <p className="text-lg font-semibold text-primary mt-1">{data.norwoodStage}</p>
          </div>
          <div className="bg-gray-50 rounded-lg p-4">
            <h4 className="font-medium text-gray-900">Severity</h4>
            <p className="text-lg font-semibold text-accent mt-1">
              {data.estimatedLossPercentage < 25 ? 'Mild' : 
               data.estimatedLossPercentage < 50 ? 'Moderate' : 'Advanced'}
            </p>
          </div>
        </div>

        {data.imageUrl && (
          <div className="mb-4">
            <h4 className="font-medium text-gray-900 mb-2">Analyzed Photo</h4>
            <img 
              src={data.imageUrl} 
              alt="Analyzed hair photo" 
              className="w-full h-48 object-cover rounded-lg"
            />
          </div>
        )}

        <div className="border-t pt-4">
          <div className="flex items-center space-x-2 mb-2">
            <Info className="w-4 h-4 text-blue-500" />
            <h4 className="font-medium text-gray-900">Recommendations Available</h4>
          </div>
          <p className="text-sm text-gray-600">
            Personalized recommendations based on your analysis are ready to view.
          </p>
        </div>
      </div>
    )
  }

  if (variant === 'progress') {
    return (
      <div className="bg-surface rounded-lg shadow-card p-6">
        <div className="flex items-start justify-between mb-4">
          <div>
            <h3 className="text-xl font-semibold text-textPrimary">Progress Tracking</h3>
            <p className="text-sm text-gray-500">Monitor your hair regrowth journey</p>
          </div>
          <TrendingUp className="w-6 h-6 text-accent" />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {data.map((photo, index) => (
            <div key={photo.photoId} className="bg-gray-50 rounded-lg p-4">
              <img 
                src={photo.imageUrl} 
                alt={`Progress photo ${index + 1}`}
                className="w-full h-32 object-cover rounded-lg mb-2"
              />
              <p className="text-sm text-gray-600">
                {format(new Date(photo.uploadTimestamp), 'MMM dd, yyyy')}
              </p>
            </div>
          ))}
        </div>

        {data.length === 0 && (
          <div className="text-center py-8">
            <p className="text-gray-500">No progress photos yet</p>
            <p className="text-sm text-gray-400 mt-1">Upload photos to track your progress</p>
          </div>
        )}
      </div>
    )
  }

  return null
}

export default ResultCard