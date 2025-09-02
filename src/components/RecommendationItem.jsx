import React from 'react'
import { Pill, Utensils, Hand } from 'lucide-react'

const RecommendationItem = ({ variant, title, description, items }) => {
  const getIcon = () => {
    switch (variant) {
      case 'nutrition':
        return <Utensils className="w-6 h-6 text-accent" />
      case 'medication':
        return <Pill className="w-6 h-6 text-blue-500" />
      case 'scalpCare':
        return <Hand className="w-6 h-6 text-purple-500" />
      default:
        return <Utensils className="w-6 h-6 text-gray-500" />
    }
  }

  const getBgColor = () => {
    switch (variant) {
      case 'nutrition':
        return 'bg-green-50 border-green-200'
      case 'medication':
        return 'bg-blue-50 border-blue-200'
      case 'scalpCare':
        return 'bg-purple-50 border-purple-200'
      default:
        return 'bg-gray-50 border-gray-200'
    }
  }

  return (
    <div className={`border rounded-lg p-6 ${getBgColor()}`}>
      <div className="flex items-start space-x-4">
        <div className="flex-shrink-0">
          {getIcon()}
        </div>
        <div className="flex-1">
          <h3 className="text-lg font-semibold text-textPrimary mb-2">{title}</h3>
          <p className="text-gray-600 mb-4">{description}</p>
          
          <ul className="space-y-2">
            {items.map((item, index) => (
              <li key={index} className="flex items-start space-x-2">
                <span className="w-1.5 h-1.5 bg-current rounded-full mt-2 flex-shrink-0 opacity-60"></span>
                <span className="text-sm text-gray-700">{item}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  )
}

export default RecommendationItem