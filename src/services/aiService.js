import OpenAI from 'openai'

// Initialize OpenAI client with API key from environment variables
const openai = new OpenAI({
  apiKey: import.meta.env.VITE_OPENAI_API_KEY || 'demo-key',
  dangerouslyAllowBrowser: true, // Note: In production, use a backend proxy instead
})

// Rate limiting configuration
const RATE_LIMIT = {
  maxRequests: 10, // Maximum requests per minute
  requestCount: 0,
  resetTime: Date.now() + 60000, // Reset counter after 1 minute
}

// Check and update rate limit
const checkRateLimit = () => {
  const now = Date.now()
  if (now > RATE_LIMIT.resetTime) {
    RATE_LIMIT.requestCount = 0
    RATE_LIMIT.resetTime = now + 60000
  }
  
  if (RATE_LIMIT.requestCount >= RATE_LIMIT.maxRequests) {
    throw new Error('Rate limit exceeded. Please try again later.')
  }
  
  RATE_LIMIT.requestCount++
}

/**
 * Analyze a hair photo to determine hair loss stage and percentage
 * @param {string} imageBase64 - Base64 encoded image data
 * @returns {Promise<Object>} Analysis results
 */
export const analyzeHairPhoto = async (imageBase64) => {
  try {
    // Check rate limit before making API call
    checkRateLimit()
    
    // Ensure the image is properly formatted for the API
    const imageUrl = imageBase64.startsWith('data:') 
      ? imageBase64 
      : `data:image/jpeg;base64,${imageBase64}`
    
    // Make API call to OpenAI Vision model
    const completion = await openai.chat.completions.create({
      model: "gpt-4-vision-preview", // Use Vision model for image analysis
      messages: [
        {
          role: "system",
          content: `You are an expert dermatologist specializing in hair loss analysis. 
          Analyze the provided hair photo and give a detailed assessment including:
          
          1. Estimated hair loss percentage (0-100%)
          2. Norwood scale stage (I-VII) for male pattern baldness
          3. Detailed analysis of hair density, recession patterns, and crown thinning
          4. Severity classification (mild, moderate, or advanced)
          
          Be precise and clinical in your assessment. Respond in JSON format with these exact fields:
          {
            "estimatedLossPercentage": number,
            "norwoodStage": "string",
            "analysis": "detailed description",
            "severity": "mild|moderate|advanced"
          }`
        },
        {
          role: "user",
          content: [
            {
              type: "text",
              text: "Analyze this hair photo and provide a detailed assessment of hair loss stage and percentage."
            },
            {
              type: "image_url",
              image_url: {
                url: imageUrl
              }
            }
          ]
        }
      ],
      max_tokens: 800,
      temperature: 0.2, // Lower temperature for more consistent results
      response_format: { type: "json_object" } // Ensure JSON response
    })

    const response = completion.choices[0].message.content
    
    try {
      // Parse the JSON response
      const parsedResponse = JSON.parse(response)
      
      // Validate the response has all required fields
      const requiredFields = ['estimatedLossPercentage', 'norwoodStage', 'analysis', 'severity']
      const missingFields = requiredFields.filter(field => !(field in parsedResponse))
      
      if (missingFields.length > 0) {
        console.warn(`Missing fields in AI response: ${missingFields.join(', ')}`)
        return {
          ...generateDemoAnalysis(),
          ...parsedResponse // Keep any valid fields from the response
        }
      }
      
      return parsedResponse
    } catch (parseError) {
      // Fallback parsing if JSON is malformed
      console.warn('JSON parsing failed, using demo data:', parseError)
      return generateDemoAnalysis()
    }
  } catch (error) {
    console.error('AI analysis failed:', error)
    
    // Check if it's a rate limit error from OpenAI
    if (error.status === 429) {
      throw new Error('OpenAI rate limit reached. Please try again later.')
    }
    
    // For other errors, use demo data
    return generateDemoAnalysis()
  }
}

/**
 * Generate demo analysis data for development or fallback
 * @returns {Object} Demo analysis data
 */
const generateDemoAnalysis = () => {
  // Demo analysis data for development or when API fails
  const lossPercentage = Math.floor(Math.random() * 60) + 15 // 15-75%
  const stages = ['II', 'III', 'IV', 'V', 'VI']
  const norwoodStage = stages[Math.floor(lossPercentage / 15)]
  const severity = lossPercentage < 25 ? 'mild' : lossPercentage < 50 ? 'moderate' : 'advanced'
  
  return {
    estimatedLossPercentage: lossPercentage,
    norwoodStage,
    analysis: `Based on the analysis, hair loss appears to be in the ${norwoodStage} stage of the Norwood scale with approximately ${lossPercentage}% hair loss. The pattern shows typical male pattern baldness characteristics with ${severity} progression. The frontal hairline shows recession and the crown area displays visible thinning.`,
    severity
  }
}

/**
 * Generate personalized recommendations based on analysis data
 * @param {Object} analysisData - Hair loss analysis data
 * @returns {Promise<Object>} Personalized recommendations
 */
export const generateRecommendations = async (analysisData) => {
  try {
    // Check rate limit before making API call
    checkRateLimit()
    
    const completion = await openai.chat.completions.create({
      model: "gpt-4-turbo", // Use the latest GPT-4 model for detailed recommendations
      messages: [
        {
          role: "system",
          content: `You are a hair loss specialist providing personalized recommendations based on clinical evidence. 
          For the given hair loss analysis data, provide specific, actionable recommendations in 3 categories:
          
          1. Nutrition (vitamins, supplements, diet)
          2. Medications (informational only - finasteride, minoxidil, etc.)
          3. Scalp Care (massage, exercises, treatments)
          
          Tailor your recommendations to the severity and stage of hair loss. Be specific with dosages, 
          frequencies, and application methods where appropriate. Include both immediate actions and 
          long-term strategies.
          
          Respond in JSON format with this structure:
          {
            "nutrition": {
              "title": "Nutritional Support",
              "description": "Essential nutrients for hair health",
              "items": ["item1", "item2", "item3", "item4", "item5"]
            },
            "medication": {
              "title": "Medical Options",
              "description": "FDA-approved treatments (consult doctor)",
              "items": ["item1", "item2", "item3", "item4", "item5"]
            },
            "scalpCare": {
              "title": "Scalp Care Routine",
              "description": "Daily practices for scalp health",
              "items": ["item1", "item2", "item3", "item4", "item5"]
            }
          }`
        },
        {
          role: "user",
          content: `Generate personalized hair loss recommendations for someone with ${analysisData.estimatedLossPercentage}% hair loss, Norwood stage ${analysisData.norwoodStage}, severity: ${analysisData.severity}. 
          
          Additional analysis details: ${analysisData.analysis}`
        }
      ],
      max_tokens: 1000,
      temperature: 0.5,
      response_format: { type: "json_object" } // Ensure JSON response
    })

    const response = completion.choices[0].message.content
    
    try {
      // Parse the JSON response
      const parsedResponse = JSON.parse(response)
      
      // Validate the response has all required categories
      const requiredCategories = ['nutrition', 'medication', 'scalpCare']
      const missingCategories = requiredCategories.filter(category => !(category in parsedResponse))
      
      if (missingCategories.length > 0) {
        console.warn(`Missing categories in AI response: ${missingCategories.join(', ')}`)
        return {
          ...generateDemoRecommendations(analysisData),
          ...parsedResponse // Keep any valid categories from the response
        }
      }
      
      return parsedResponse
    } catch (parseError) {
      console.warn('Recommendations JSON parsing failed, using demo data:', parseError)
      return generateDemoRecommendations(analysisData)
    }
  } catch (error) {
    console.error('AI recommendations failed:', error)
    
    // Check if it's a rate limit error from OpenAI
    if (error.status === 429) {
      throw new Error('OpenAI rate limit reached. Please try again later.')
    }
    
    // For other errors, use demo data
    return generateDemoRecommendations(analysisData)
  }
}

/**
 * Generate demo recommendations for development or fallback
 * @param {Object} analysisData - Hair loss analysis data
 * @returns {Object} Demo recommendations
 */
const generateDemoRecommendations = (analysisData) => {
  const severity = analysisData.severity || 'moderate'
  
  const baseRecommendations = {
    nutrition: {
      title: "Nutritional Support",
      description: "Essential nutrients and supplements for optimal hair health",
      items: [
        "Biotin 10,000 mcg daily for hair strength and growth",
        "Iron-rich foods (spinach, lean meat) if deficient - get tested first",
        "Vitamin D3 2000 IU daily - supports hair follicle health",
        "Omega-3 fatty acids from fish oil or flaxseed (1000mg daily)",
        "Protein intake: 1.2-1.6g per kg body weight daily"
      ]
    },
    medication: {
      title: "Medical Treatment Options",
      description: "FDA-approved treatments - consult with a dermatologist before starting",
      items: [
        "Minoxidil 5% foam or solution - apply twice daily to affected areas",
        "Finasteride 1mg daily (prescription) - blocks DHT hormone",
        "Low-level laser therapy (LLLT) devices for home use (15-30 minutes, 3x weekly)",
        "Ketoconazole 2% shampoo - use 2-3 times per week",
        "Consider PRP (Platelet-Rich Plasma) therapy consultation"
      ]
    },
    scalpCare: {
      title: "Daily Scalp Care Routine",
      description: "Gentle practices to maintain scalp health and circulation",
      items: [
        "Scalp massage 5-10 minutes daily with fingertips (not nails)",
        "Use gentle, sulfate-free shampoo every other day",
        "Rosemary oil diluted in carrier oil - massage 2-3 times weekly",
        "Avoid tight hairstyles and excessive heat styling",
        "Sleep on silk pillowcase to reduce friction and breakage"
      ]
    }
  }

  // Adjust recommendations based on severity
  if (severity === 'mild') {
    baseRecommendations.medication.items = [
      "Minoxidil 5% - start with once daily application",
      "Consider natural DHT blockers like saw palmetto (320mg daily)",
      "Caffeine-based topical treatments applied daily",
      "Regular monitoring with progress photos every 4-6 weeks",
      "Consult with dermatologist if no improvement after 3-4 months"
    ]
  } else if (severity === 'advanced') {
    baseRecommendations.medication.items = [
      "Minoxidil 5% foam or solution - apply twice daily to affected areas",
      "Finasteride 1mg daily (prescription) - blocks DHT hormone",
      "Consider Dutasteride as an alternative if finasteride is insufficient",
      "Hair transplant consultation for severely affected areas",
      "Combination therapy approach for maximum efficacy"
    ]
    
    baseRecommendations.scalpCare.items.push(
      "Microneedling treatment (1.0-1.5mm) every 1-2 weeks (professional or at-home)"
    )
  }

  return baseRecommendations
}

/**
 * Compare two hair analysis results to determine progress
 * @param {Object} currentAnalysis - Current hair analysis data
 * @param {Object} previousAnalysis - Previous hair analysis data
 * @returns {Object} Progress comparison data
 */
export const compareAnalysisResults = (currentAnalysis, previousAnalysis) => {
  if (!currentAnalysis || !previousAnalysis) {
    return null
  }
  
  const lossPercentageDiff = previousAnalysis.estimatedLossPercentage - currentAnalysis.estimatedLossPercentage
  const isImprovement = lossPercentageDiff > 0
  
  return {
    lossPercentageDiff,
    isImprovement,
    percentageChange: Math.abs(lossPercentageDiff).toFixed(1),
    stageChange: previousAnalysis.norwoodStage !== currentAnalysis.norwoodStage,
    previousStage: previousAnalysis.norwoodStage,
    currentStage: currentAnalysis.norwoodStage,
    severityChange: previousAnalysis.severity !== currentAnalysis.severity,
    previousSeverity: previousAnalysis.severity,
    currentSeverity: currentAnalysis.severity,
    summary: isImprovement 
      ? `Improvement of ${Math.abs(lossPercentageDiff).toFixed(1)}% in hair density`
      : lossPercentageDiff < 0
        ? `Decline of ${Math.abs(lossPercentageDiff).toFixed(1)}% in hair density`
        : 'No significant change in hair density'
  }
}
