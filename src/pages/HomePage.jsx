import React from 'react'
import { Link } from 'react-router-dom'
import { useUser } from '../contexts/UserContext'
import { Camera, TrendingUp, Shield, Zap, CheckCircle, Star } from 'lucide-react'
import CTAButton from '../components/CTAButton'

const HomePage = () => {
  const { isAuthenticated } = useUser()

  const features = [
    {
      icon: <Camera className="w-8 h-8 text-primary" />,
      title: "AI Photo Analysis",
      description: "Upload a photo and get instant hair loss assessment using advanced AI technology"
    },
    {
      icon: <TrendingUp className="w-8 h-8 text-accent" />,
      title: "Progress Tracking",
      description: "Monitor your hair regrowth journey with visual comparisons and detailed analytics"
    },
    {
      icon: <Shield className="w-8 h-8 text-purple-500" />,
      title: "Personalized Plans",
      description: "Get tailored recommendations for nutrition, treatments, and scalp care routines"
    }
  ]

  const benefits = [
    "Accurate Norwood scale assessment",
    "Personalized regrowth strategies",
    "Progress tracking with photos",
    "Expert-backed recommendations",
    "Private and secure analysis",
    "24/7 access to your data"
  ]

  const testimonials = [
    {
      name: "Michael R.",
      text: "The AI analysis was spot-on and the recommendations actually work. I've seen real improvement in just 3 months!",
      rating: 5
    },
    {
      name: "David L.",
      text: "Finally, a tool that gives me concrete data about my hair loss progress. The tracking feature is incredibly motivating.",
      rating: 5
    },
    {
      name: "James K.",
      text: "The personalized recommendations helped me understand what products actually work for my stage of hair loss.",
      rating: 5
    }
  ]

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="gradient-bg text-white py-20">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <div className="animate-fade-in">
              <h1 className="text-5xl font-bold tracking-tight mb-6">
                Your Personalized Path to Healthier Hair, Powered by AI
              </h1>
              <p className="text-xl leading-7 text-blue-100 mb-8">
                Get instant hair loss analysis, personalized regrowth strategies, and track your progress with cutting-edge AI technology.
              </p>
              <div className="flex flex-col sm:flex-row gap-4">
                <Link to={isAuthenticated ? "/analysis" : "/auth"}>
                  <CTAButton variant="secondary" className="w-full sm:w-auto">
                    Start Free Analysis
                  </CTAButton>
                </Link>
                <Link to="/pricing">
                  <CTAButton variant="outline" className="w-full sm:w-auto text-white border-white hover:bg-white hover:text-primary">
                    View Pricing
                  </CTAButton>
                </Link>
              </div>
            </div>
            
            <div className="relative animate-slide-up">
              <div className="bg-white/10 glass-effect rounded-2xl p-8">
                <div className="flex items-center justify-between mb-6">
                  <div className="w-16 h-16 bg-white/20 rounded-full flex items-center justify-center">
                    <Camera className="w-8 h-8 text-white" />
                  </div>
                  <div className="text-right">
                    <div className="text-3xl font-bold">25%</div>
                    <div className="text-sm text-blue-200">Hair Loss</div>
                  </div>
                </div>
                <div className="space-y-4">
                  <div className="bg-white/10 rounded-lg p-4">
                    <div className="text-sm text-blue-200 mb-1">Norwood Stage</div>
                    <div className="text-lg font-semibold">Stage III</div>
                  </div>
                  <div className="bg-white/10 rounded-lg p-4">
                    <div className="text-sm text-blue-200 mb-1">Recommendations</div>
                    <div className="text-lg font-semibold">Ready</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 bg-background">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-textPrimary mb-4">
              Advanced Hair Analysis Technology
            </h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              Our AI-powered platform provides comprehensive hair loss assessment and personalized treatment recommendations.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {features.map((feature, index) => (
              <div key={index} className="bg-surface rounded-lg shadow-card p-8 text-center animate-slide-up">
                <div className="flex justify-center mb-4">
                  {feature.icon}
                </div>
                <h3 className="text-xl font-semibold text-textPrimary mb-3">
                  {feature.title}
                </h3>
                <p className="text-gray-600 leading-relaxed">
                  {feature.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Benefits Section */}
      <section className="py-20 bg-surface">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <div>
              <h2 className="text-4xl font-bold text-textPrimary mb-6">
                Why Choose HairRevive AI?
              </h2>
              <p className="text-xl text-gray-600 mb-8">
                Get scientifically-backed insights and personalized recommendations that adapt to your unique hair loss pattern.
              </p>
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {benefits.map((benefit, index) => (
                  <div key={index} className="flex items-center space-x-3">
                    <CheckCircle className="w-5 h-5 text-accent flex-shrink-0" />
                    <span className="text-gray-700">{benefit}</span>
                  </div>
                ))}
              </div>
            </div>
            
            <div className="bg-gradient-to-br from-primary/10 to-accent/10 rounded-2xl p-8">
              <div className="space-y-6">
                <div className="bg-surface rounded-lg p-6 shadow-sm">
                  <div className="flex items-center justify-between mb-4">
                    <span className="text-sm font-medium text-gray-500">Hair Loss Analysis</span>
                    <Zap className="w-5 h-5 text-primary" />
                  </div>
                  <div className="text-2xl font-bold text-textPrimary">35% Loss</div>
                  <div className="text-sm text-gray-600">Stage IV - Moderate</div>
                </div>
                
                <div className="bg-surface rounded-lg p-6 shadow-sm">
                  <div className="text-sm font-medium text-gray-500 mb-2">Progress This Month</div>
                  <div className="flex items-center space-x-2">
                    <TrendingUp className="w-4 h-4 text-accent" />
                    <span className="text-lg font-semibold text-accent">+2.5% Improvement</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Testimonials Section */}
      <section className="py-20 bg-background">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-textPrimary mb-4">
              Trusted by Thousands
            </h2>
            <p className="text-xl text-gray-600">
              See what our users are saying about their hair regrowth journey
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {testimonials.map((testimonial, index) => (
              <div key={index} className="bg-surface rounded-lg shadow-card p-6">
                <div className="flex items-center mb-4">
                  {[...Array(testimonial.rating)].map((_, i) => (
                    <Star key={i} className="w-5 h-5 text-yellow-400 fill-current" />
                  ))}
                </div>
                <p className="text-gray-700 mb-4 italic">"{testimonial.text}"</p>
                <div className="font-semibold text-textPrimary">- {testimonial.name}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 gradient-bg text-white">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-4xl font-bold mb-6">
            Ready to Start Your Hair Regrowth Journey?
          </h2>
          <p className="text-xl text-blue-100 mb-8 max-w-2xl mx-auto">
            Join thousands of users who've discovered their personalized path to healthier hair with HairRevive AI.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link to={isAuthenticated ? "/analysis" : "/auth"}>
              <CTAButton variant="secondary" className="w-full sm:w-auto">
                Get Your Free Analysis
              </CTAButton>
            </Link>
            <Link to="/pricing">
              <CTAButton variant="outline" className="w-full sm:w-auto text-white border-white hover:bg-white hover:text-primary">
                View All Plans
              </CTAButton>
            </Link>
          </div>
        </div>
      </section>
    </div>
  )
}

export default HomePage