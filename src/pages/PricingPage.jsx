import React from 'react'
import { useUser } from '../contexts/UserContext'
import { Check, Star, Zap, Shield } from 'lucide-react'
import CTAButton from '../components/CTAButton'

const PricingPage = () => {
  const { user, updateSubscription, hasActiveSubscription } = useUser()

  const handleSubscribe = (planType) => {
    // In a real app, this would integrate with Stripe
    // For demo, we'll simulate subscription activation
    if (user) {
      updateSubscription('active')
      alert(`Successfully subscribed to ${planType} plan!`)
    } else {
      window.location.href = '/auth'
    }
  }

  const handleOneTimePayment = () => {
    // Simulate one-time payment
    alert('One-time analysis payment processed! You can now access full analysis results.')
  }

  const plans = [
    {
      name: 'One-Time Analysis',
      price: '$1.99',
      period: 'per analysis',
      description: 'Perfect for trying our service or occasional use',
      features: [
        'Single AI hair analysis',
        'Norwood stage assessment',
        'Basic recommendations',
        'Hair loss percentage',
        'Photo analysis report'
      ],
      buttonText: 'Buy Analysis',
      variant: 'outline',
      popular: false,
      onSelect: () => handleOneTimePayment()
    },
    {
      name: 'Pro Subscription',
      price: '$9.99',
      period: 'per month',
      description: 'Complete hair regrowth solution with unlimited access',
      features: [
        'Unlimited AI analyses',
        'Detailed progress tracking',
        'Personalized recommendations',
        'Progress photo storage',
        'Trend analytics & charts',
        'Priority customer support',
        'New features first',
        'Export progress reports'
      ],
      buttonText: hasActiveSubscription ? 'Current Plan' : 'Start Subscription',
      variant: 'primary',
      popular: true,
      onSelect: () => handleSubscribe('Pro')
    },
    {
      name: 'Premium Annual',
      price: '$99.99',
      period: 'per year',
      originalPrice: '$119.88',
      description: 'Best value for serious hair regrowth commitment',
      features: [
        'Everything in Pro plan',
        'Advanced AI insights',
        'Quarterly progress reports',
        'Dermatologist consultation credit',
        'Custom treatment timelines',
        'Family account sharing',
        '2 months free',
        'Money-back guarantee'
      ],
      buttonText: 'Save 17%',
      variant: 'secondary',
      popular: false,
      onSelect: () => handleSubscribe('Premium Annual')
    }
  ]

  return (
    <div className="min-h-screen bg-background py-12">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center mb-16">
          <h1 className="text-4xl font-bold text-textPrimary mb-4">
            Choose Your Hair Regrowth Plan
          </h1>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto">
            Select the perfect plan to start your personalized hair regrowth journey with AI-powered analysis and expert recommendations.
          </p>
        </div>

        {/* Current Plan Status */}
        {user && (
          <div className="bg-surface rounded-lg shadow-card p-6 mb-12">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <div className={`w-3 h-3 rounded-full ${hasActiveSubscription ? 'bg-green-500' : 'bg-yellow-500'}`}></div>
                <span className="text-lg font-semibold text-textPrimary">
                  Current Status: {hasActiveSubscription ? 'Pro Subscriber' : 'Trial User'}
                </span>
              </div>
              {hasActiveSubscription && (
                <div className="flex items-center space-x-2">
                  <Star className="w-5 h-5 text-yellow-400 fill-current" />
                  <span className="text-sm text-gray-600">Active Subscription</span>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Pricing Cards */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-16">
          {plans.map((plan, index) => (
            <div
              key={index}
              className={`relative bg-surface rounded-2xl shadow-card overflow-hidden ${
                plan.popular ? 'ring-2 ring-primary' : ''
              }`}
            >
              {plan.popular && (
                <div className="absolute top-0 left-0 right-0 bg-primary text-white text-center py-2 text-sm font-medium">
                  Most Popular
                </div>
              )}

              <div className={`p-8 ${plan.popular ? 'pt-12' : ''}`}>
                <div className="text-center mb-8">
                  <h3 className="text-2xl font-bold text-textPrimary mb-2">
                    {plan.name}
                  </h3>
                  <div className="mb-4">
                    {plan.originalPrice && (
                      <span className="text-lg text-gray-400 line-through mr-2">
                        {plan.originalPrice}
                      </span>
                    )}
                    <span className="text-4xl font-bold text-primary">
                      {plan.price}
                    </span>
                    <span className="text-gray-600 ml-1">
                      {plan.period}
                    </span>
                  </div>
                  <p className="text-gray-600">
                    {plan.description}
                  </p>
                </div>

                <ul className="space-y-4 mb-8">
                  {plan.features.map((feature, featureIndex) => (
                    <li key={featureIndex} className="flex items-start space-x-3">
                      <Check className="w-5 h-5 text-accent flex-shrink-0 mt-0.5" />
                      <span className="text-gray-700">{feature}</span>
                    </li>
                  ))}
                </ul>

                <CTAButton
                  variant={plan.variant}
                  onClick={plan.onSelect}
                  disabled={hasActiveSubscription && plan.name === 'Pro Subscription'}
                  className="w-full"
                >
                  {plan.buttonText}
                </CTAButton>
              </div>
            </div>
          ))}
        </div>

        {/* Features Comparison */}
        <div className="bg-surface rounded-lg shadow-card overflow-hidden mb-16">
          <div className="px-8 py-6 bg-gray-50 border-b">
            <h2 className="text-2xl font-bold text-textPrimary">
              Feature Comparison
            </h2>
            <p className="text-gray-600 mt-2">
              Compare what's included in each plan
            </p>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-4 text-left text-sm font-medium text-gray-900">
                    Features
                  </th>
                  <th className="px-6 py-4 text-center text-sm font-medium text-gray-900">
                    One-Time
                  </th>
                  <th className="px-6 py-4 text-center text-sm font-medium text-gray-900">
                    Pro Monthly
                  </th>
                  <th className="px-6 py-4 text-center text-sm font-medium text-gray-900">
                    Premium Annual
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {[
                  ['AI Hair Analysis', true, true, true],
                  ['Norwood Scale Assessment', true, true, true],
                  ['Progress Tracking', false, true, true],
                  ['Unlimited Analyses', false, true, true],
                  ['Detailed Recommendations', false, true, true],
                  ['Advanced Analytics', false, false, true],
                  ['Priority Support', false, true, true],
                  ['Dermatologist Consultation', false, false, true]
                ].map(([feature, oneTime, pro, premium], index) => (
                  <tr key={index}>
                    <td className="px-6 py-4 text-sm text-gray-900">{feature}</td>
                    <td className="px-6 py-4 text-center">
                      {oneTime ? (
                        <Check className="w-5 h-5 text-accent mx-auto" />
                      ) : (
                        <span className="text-gray-400">—</span>
                      )}
                    </td>
                    <td className="px-6 py-4 text-center">
                      {pro ? (
                        <Check className="w-5 h-5 text-accent mx-auto" />
                      ) : (
                        <span className="text-gray-400">—</span>
                      )}
                    </td>
                    <td className="px-6 py-4 text-center">
                      {premium ? (
                        <Check className="w-5 h-5 text-accent mx-auto" />
                      ) : (
                        <span className="text-gray-400">—</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Trust Badges */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-16">
          <div className="text-center">
            <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <Shield className="w-8 h-8 text-primary" />
            </div>
            <h3 className="text-lg font-semibold text-textPrimary mb-2">
              Secure & Private
            </h3>
            <p className="text-gray-600">
              Your photos and data are encrypted and never shared with third parties.
            </p>
          </div>

          <div className="text-center">
            <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <Zap className="w-8 h-8 text-accent" />
            </div>
            <h3 className="text-lg font-semibold text-textPrimary mb-2">
              Instant Results
            </h3>
            <p className="text-gray-600">
              Get your hair analysis results in seconds with our advanced AI technology.
            </p>
          </div>

          <div className="text-center">
            <div className="w-16 h-16 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <Star className="w-8 h-8 text-purple-600" />
            </div>
            <h3 className="text-lg font-semibold text-textPrimary mb-2">
              Expert-Backed
            </h3>
            <p className="text-gray-600">
              Recommendations based on clinical research and dermatologist expertise.
            </p>
          </div>
        </div>

        {/* FAQ Section */}
        <div className="bg-surface rounded-lg shadow-card p-8">
          <h2 className="text-2xl font-bold text-textPrimary mb-8 text-center">
            Frequently Asked Questions
          </h2>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div>
              <h3 className="text-lg font-semibold text-textPrimary mb-2">
                Can I cancel my subscription anytime?
              </h3>
              <p className="text-gray-600 mb-4">
                Yes, you can cancel your subscription at any time. You'll continue to have access until the end of your current billing period.
              </p>

              <h3 className="text-lg font-semibold text-textPrimary mb-2">
                Is my photo data secure?
              </h3>
              <p className="text-gray-600">
                Absolutely. All photos are encrypted and stored securely. We never share your personal data with third parties.
              </p>
            </div>

            <div>
              <h3 className="text-lg font-semibold text-textPrimary mb-2">
                How accurate is the AI analysis?
              </h3>
              <p className="text-gray-600 mb-4">
                Our AI has been trained on thousands of hair loss cases and provides assessments comparable to dermatologist evaluations for initial screening.
              </p>

              <h3 className="text-lg font-semibold text-textPrimary mb-2">
                Do you offer refunds?
              </h3>
              <p className="text-gray-600">
                We offer a 30-day money-back guarantee for annual plans. One-time analyses are non-refundable once processed.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default PricingPage