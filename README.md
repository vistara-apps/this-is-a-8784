# HairRevive AI

![HairRevive AI Logo](public/logo.png)

Your Personalized Path to Healthier Hair, Powered by AI.

## Overview

HairRevive AI is a web application that analyzes user-submitted head photos to estimate hair loss stage and provides personalized regrowth strategies. The application uses advanced AI to analyze hair photos, determine the Norwood scale stage, and offer tailored recommendations for improving hair health.

## Features

### 1. Automated Hair Loss Analysis

Upload a photo of your head and get an AI-powered analysis that includes:
- Estimated hair loss percentage
- Norwood scale stage assessment
- Detailed analysis of hair density and patterns
- Severity classification (mild, moderate, advanced)

### 2. Personalized Regrowth Strategies

Receive tailored recommendations in three key areas:
- **Nutrition**: Vitamins, supplements, and dietary advice
- **Medications**: Information on FDA-approved treatments (for educational purposes only)
- **Scalp Care**: Massage techniques, exercises, and maintenance tips

### 3. Progress Tracking

Monitor your hair regrowth journey:
- Upload new photos over time
- Compare before and after images
- Track changes in hair density and Norwood stage
- Visualize your progress with detailed metrics

## Technology Stack

- **Frontend**: React, Vite, Tailwind CSS
- **Backend**: Supabase (Auth, Database, Storage)
- **AI**: OpenAI GPT-4 Vision and GPT-4 Turbo
- **Payments**: Stripe

## Getting Started

### Prerequisites

- Node.js 16+
- npm or yarn
- Supabase account
- OpenAI API key
- Stripe account (for payment processing)

### Installation

1. Clone the repository:
   ```bash
   git clone https://github.com/yourusername/hairrevive-ai.git
   cd hairrevive-ai
   ```

2. Install dependencies:
   ```bash
   npm install
   # or
   yarn install
   ```

3. Create a `.env` file in the root directory with the following variables:
   ```
   VITE_SUPABASE_URL=your-supabase-url
   VITE_SUPABASE_ANON_KEY=your-supabase-anon-key
   VITE_OPENAI_API_KEY=your-openai-api-key
   VITE_STRIPE_PUBLISHABLE_KEY=your-stripe-publishable-key
   VITE_STRIPE_SECRET_KEY=your-stripe-secret-key
   VITE_STRIPE_WEBHOOK_SECRET=your-stripe-webhook-secret
   ```

4. Start the development server:
   ```bash
   npm run dev
   # or
   yarn dev
   ```

5. Open your browser and navigate to `http://localhost:5173`

### Supabase Setup

1. Create a new Supabase project
2. Set up the database tables as described in the [Supabase Documentation](docs/supabase.md)
3. Configure authentication settings
4. Create storage buckets for images

### Stripe Setup

1. Create a Stripe account
2. Set up products and prices for subscriptions and one-time purchases
3. Configure webhook endpoints

## Documentation

- [API Documentation](docs/api.md)
- [Supabase Integration](docs/supabase.md)
- [OpenAI Integration](docs/openai.md)

## Business Model

HairRevive AI offers a flexible pricing model:

- **Subscription**: $9.99/month for full access to all features
- **One-Time Analysis**: $1.99 per analysis for users who prefer a pay-as-you-go approach

## Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## Acknowledgements

- [OpenAI](https://openai.com/) for providing the AI models
- [Supabase](https://supabase.com/) for the backend infrastructure
- [Stripe](https://stripe.com/) for payment processing
- [Tailwind CSS](https://tailwindcss.com/) for styling
- [Vite](https://vitejs.dev/) for the build tool

