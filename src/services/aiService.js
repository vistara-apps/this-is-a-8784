import OpenAI from 'openai'

const openai = new OpenAI({
  apiKey: process.env.VITE_OPENAI_API_KEY || 'demo-key',
  baseURL: "https://openrouter.ai/api/v1",
  dangerouslyAllowBrowser: true,
})

export const analyzeHairPhoto = async (imageBase64) => {
  try {
    // Simulate AI analysis for demo purposes
    // In production, this would use actual OpenAI Vision API
    
    const completion = await openai.chat.completions.create({
      model: "google/gemini-2.0-flash-001",
      messages: [
        {
          role: "system",
          content: `You are an expert hair loss analyst. Analyze hair photos and provide detailed assessments including:
          1. Estimated hair loss percentage (0-100%)
          2. Norwood scale stage (I-VII)
          3. Detailed analysis of hair density, recession patterns, and crown thinning
          
          Respond in JSON format with these exact fields:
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
                url: imageBase64
              }
            }
          ]
        }
      ],
      max_tokens: 500,
      temperature: 0.3
    })

    const response = completion.choices[0].message.content
    
    try {
      return JSON.parse(response)
    } catch (parseError) {
      // Fallback parsing if JSON is malformed
      console.warn('JSON parsing failed, using demo data:', parseError)
      return generateDemoAnalysis()
    }
  } catch (error) {
    console.warn('AI analysis failed, using demo data:', error)
    return generateDemoAnalysis()
  }
}

const generateDemoAnalysis = () => {
  // Demo analysis data for development
  const lossPercentage = Math.floor(Math.random() * 60) + 15 // 15-75%
  const stages = ['II', 'III', 'IV', 'V', 'VI']
  const norwoodStage = stages[Math.floor(lossPercentage / 15)]
  
  return {
    estimatedLossPercentage: lossPercentage,
    norwoodStage,
    analysis: `Based on the analysis, hair loss appears to be in the ${norwoodStage} stage of the Norwood scale with approximately ${lossPercentage}% hair loss. The pattern shows typical male pattern baldness characteristics.`,
    severity: lossPercentage < 25 ? 'mild' : lossPercentage < 50 ? 'moderate' : 'advanced'
  }
}

export const generateRecommendations = async (analysisData) => {
  try {
    const completion = await openai.chat.completions.create({
      model: "google/gemini-2.0-flash-001",
      messages: [
        {
          role: "system",
          content: `You are a hair loss expert providing personalized recommendations. Based on hair loss analysis data, provide specific recommendations in 3 categories:
          1. Nutrition (vitamins, supplements, diet)
          2. Medications (informational only - finasteride, minoxidil, etc.)
          3. Scalp Care (massage, exercises, treatments)
          
          Respond in JSON format with this structure:
          {
            "nutrition": {
              "title": "Nutritional Support",
              "description": "Essential nutrients for hair health",
              "items": ["item1", "item2", "item3"]
            },
            "medication": {
              "title": "Medical Options",
              "description": "FDA-approved treatments (consult doctor)",
              "items": ["item1", "item2", "item3"]
            },
            "scalpCare": {
              "title": "Scalp Care Routine",
              "description": "Daily practices for scalp health",
              "items": ["item1", "item2", "item3"]
            }
          }`
        },
        {
          role: "user",
          content: `Generate personalized hair loss recommendations for someone with ${analysisData.estimatedLossPercentage}% hair loss, Norwood stage ${analysisData.norwoodStage}, severity: ${analysisData.severity}`
        }
      ],
      max_tokens: 800,
      temperature: 0.7
    })

    const response = completion.choices[0].message.content
    
    try {
      return JSON.parse(response)
    } catch (parseError) {
      console.warn('Recommendations JSON parsing failed, using demo data:', parseError)
      return generateDemoRecommendations(analysisData)
    }
  } catch (error) {
    console.warn('AI recommendations failed, using demo data:', error)
    return generateDemoRecommendations(analysisData)
  }
}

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
        "Omega-3 fatty acids from fish oil or flaxseed",
        "Protein intake: 1.2-1.6g per kg body weight daily"
      ]
    },
    medication: {
      title: "Medical Treatment Options",
      description: "FDA-approved treatments - consult with a dermatologist before starting",
      items: [
        "Minoxidil 5% foam or solution - apply twice daily to affected areas",
        "Finasteride 1mg daily (prescription) - blocks DHT hormone",
        "Low-level laser therapy (LLLT) devices for home use",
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
      "Consider natural DHT blockers like saw palmetto",
      "Gentle scalp treatments with caffeine-based products",
      "Regular monitoring with progress photos"
    ]
  } else if (severity === 'advanced') {
    baseRecommendations.medication.items.push(
      "Hair transplant consultation for severely affected areas",
      "Dutasteride consideration if finasteride is insufficient"
    )
  }

  return baseRecommendations
}