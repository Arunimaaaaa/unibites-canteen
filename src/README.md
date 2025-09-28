# 🍽️ UniBites - Smart Campus Dining Platform

![UniBites Banner](https://images.unsplash.com/photo-1567620905732-2d1ec7ab7445?auto=format&fit=crop&w=1200&h=300&q=80)

A comprehensive canteen management system built for modern college campuses, featuring AI-powered ordering, real-time kitchen insights, and seamless payment integration.

## 🚀 Features

### Core Functionality
- **Smart Menu Display** with category-based organization
- **Real-time Shopping Cart** with quantity management
- **Advanced Order Management** with status tracking
- **User Authentication** with role-based access
- **Inventory Management** with availability tracking
- **GST Calculations** with detailed breakdowns

### Advanced Features
- **⚡ Express Menu** - Items ready in under 5 minutes
- **📅 Preorder System** - Schedule orders with time slots
- **👥 Group Cart** - Collaborative ordering with split payments
- **🔥 Flash Sales** - Dynamic discounts with countdown timers
- **📊 Live Analytics** - Real-time kitchen performance metrics
- **🔔 Smart Notifications** - Contextual order updates

### Payment Integration
- **PhonePe UPI Payments** - Secure digital transactions
- **Multiple Payment Methods** - UPI, Cards, Cash
- **Split Payments** - For group orders
- **Transaction Tracking** - Complete payment history

### Admin Dashboard
- **Menu Management** - Add, edit, and manage items
- **Order Tracking** - Monitor all active orders
- **Analytics Dashboard** - Sales and performance insights
- **User Management** - Admin and customer accounts

## 🛠️ Tech Stack

### Frontend
- **React 18** with TypeScript
- **Tailwind CSS v4** for styling
- **Radix UI** for accessible components
- **Vite** for fast development and builds
- **Lucide React** for icons
- **Recharts** for data visualization

### Backend
- **Supabase** for database and authentication
- **Edge Functions** with Hono web server
- **PostgreSQL** with real-time subscriptions
- **Row Level Security** for data protection

### Payment Processing
- **PhonePe Payment Gateway** with Web Crypto API
- **Secure Checksum Generation** using SHA256
- **UPI Integration** for instant payments

## 🚀 Quick Start

### Prerequisites
- Node.js 16+ 
- npm or yarn
- Supabase account
- PhonePe merchant account

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/yourusername/unibites-canteen.git
   cd unibites-canteen
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment variables**
   ```bash
   cp setup/env-template.md .env
   # Edit .env with your Supabase and PhonePe credentials
   ```

4. **Deploy Supabase Edge Functions**
   ```bash
   supabase functions deploy server
   ```

5. **Start development server**
   ```bash
   npm run dev
   ```

Visit `http://localhost:3000` to see the application.

## 📁 Project Structure

```
unibites/
├── components/           # React components
│   ├── ui/              # Reusable UI components
│   ├── AdminDashboard.tsx
│   ├── EnhancedMenu.tsx
│   ├── Cart.tsx
│   └── ...
├── utils/               # Utility functions
│   ├── supabase/        # Supabase client configuration
│   └── phonepe-payment.ts
├── supabase/
│   └── functions/
│       └── server/      # Edge Functions
├── styles/
│   └── globals.css      # Global styles and themes
└── setup/               # Setup and configuration files
```

## 🌐 Deployment

### Deploy to Vercel

1. **Connect your repository to Vercel**
2. **Configure environment variables**
3. **Deploy Supabase Edge Functions first**
4. **Deploy frontend to Vercel**

For detailed deployment instructions, see [deployment-guide.md](./deployment-guide.md).

### Environment Variables

**Frontend (Vercel)**:
```env
VITE_SUPABASE_URL=your-supabase-url
VITE_SUPABASE_ANON_KEY=your-anon-key
VITE_PHONEPE_MERCHANT_ID=your-merchant-id
```

**Backend (Supabase)**:
```env
PHONEPE_MERCHANT_ID=your-merchant-id
PHONEPE_SALT_KEY=your-salt-key
PHONEPE_SALT_INDEX=1
```

## 🏗️ Development

### Adding New Features

1. **Create feature branch**
   ```bash
   git checkout -b feature/new-feature
   ```

2. **Follow component structure**
   - Place reusable components in `/components/ui/`
   - Create feature-specific components in `/components/`
   - Use TypeScript for type safety

3. **Update tests and documentation**

### Code Style
- Use TypeScript for all new code
- Follow React best practices
- Use Tailwind CSS for styling
- Implement proper error handling
- Add loading states for async operations

## 🔧 Configuration

### Supabase Setup
1. Create a new Supabase project
2. Set up authentication providers
3. Configure Row Level Security policies
4. Deploy Edge Functions

### PhonePe Integration
1. Register as PhonePe merchant
2. Get API credentials
3. Configure webhook endpoints
4. Test in sandbox environment

## 📊 Analytics and Monitoring

- **Vercel Analytics** for performance monitoring
- **Supabase Dashboard** for database metrics
- **Real-time Order Tracking** with live updates
- **Custom Analytics Dashboard** for business insights

## 🔒 Security

- **Row Level Security** in Supabase
- **Environment variable protection** 
- **CORS configuration** for API security
- **Input validation** and sanitization
- **Secure payment processing** with PhonePe

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- **Supabase** for the amazing backend-as-a-service platform
- **Vercel** for seamless deployment and hosting
- **PhonePe** for secure payment processing
- **Radix UI** for accessible component primitives
- **Tailwind CSS** for the utility-first CSS framework

## 📞 Support

For support and questions:
- Create an issue on GitHub
- Check the [deployment guide](./deployment-guide.md)
- Review the [setup documentation](./setup/)

---

**Made with ❤️ for the future of campus dining**