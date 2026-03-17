# SkillGate - Freelance Platform with Learning System

SkillGate is a comprehensive freelance platform that combines project management with mandatory learning and curatorship to ensure quality and safety for all participants.

## Features

### Core Functionality
- **Multi-role System**: Customers, Freelancers, Curators, and Administrators
- **Order Management**: Create, bid, and manage projects with escrow payments
- **Real-time Chat**: Built-in messaging system for project communication
- **Learning Module**: Mandatory courses for freelancers with certification
- **Curator System**: Expert oversight for quality assurance
- **Admin Panel**: Comprehensive management dashboard

### Key Features
- **Secure Authentication**: JWT-based auth with OAuth support
- **Role-based Access**: Granular permissions for different user types
- **Escrow Payments**: Secure payment processing with Stripe integration
- **Rating System**: User feedback and reputation management
- **Real-time Notifications**: Email and in-app notifications
- **Responsive Design**: Works seamlessly on desktop and mobile

## Tech Stack

### Backend
- **Node.js** with Express and TypeScript
- **PostgreSQL** with Knex.js ORM
- **Redis** for caching and sessions
- **Socket.io** for real-time communication
- **JWT** for authentication
- **Stripe** for payment processing

### Frontend
- **React 18** with TypeScript
- **Redux Toolkit** for state management
- **Tailwind CSS** for styling
- **React Router** for navigation
- **React Hook Form** for form handling
- **Socket.io Client** for real-time features

### Infrastructure
- **Docker** for containerization
- **PostgreSQL** database
- **Redis** for caching
- **Nginx** for reverse proxy
- **SSL/TLS** encryption

## Quick Start

### Prerequisites
- Node.js 18+
- PostgreSQL 15+
- Redis 6+
- Docker (optional)

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd skill-gate
   ```

2. **Install dependencies**
   ```bash
   npm install
   cd backend && npm install
   cd ../frontend && npm install
   ```

3. **Set up environment variables**
   ```bash
   cp backend/.env.example backend/.env
   # Edit backend/.env with your configuration
   ```

4. **Set up database**
   ```bash
   cd backend
   npm run migrate
   npm run seed  # Optional: seed with sample data
   ```

5. **Start the development servers**
   ```bash
   # From root directory
   npm run dev
   ```

   This will start both backend (port 5000) and frontend (port 3000) servers.

### Docker Setup

```bash
# Build and start all services
docker-compose up --build

# Run database migrations
docker-compose exec backend npm run migrate
```

## API Documentation

### Authentication Endpoints
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login
- `GET /api/auth/profile` - Get user profile
- `PUT /api/auth/profile` - Update user profile

### Order Management
- `GET /api/orders` - List orders with filters
- `POST /api/orders` - Create new order
- `GET /api/orders/:id` - Get order details
- `POST /api/orders/:id/bids` - Place bid on order

### Chat System
- `GET /api/chat/:orderId` - Get chat messages
- `POST /api/chat/:orderId` - Send message

### Courses
- `GET /api/courses` - List available courses
- `GET /api/courses/:id` - Get course details
- `POST /api/courses/:id/enroll` - Enroll in course

### Admin Panel
- `GET /api/admin/dashboard` - Admin dashboard stats
- `GET /api/admin/users` - Manage users
- `GET /api/admin/orders` - Manage orders

## Database Schema

The application uses the following main tables:

- **users**: User accounts and authentication
- **profiles**: Extended user information and skills
- **orders**: Project listings and management
- **bids**: Freelancer proposals on orders
- **messages**: Chat messages between users
- **courses**: Learning content and structure
- **enrollments**: User course enrollments and progress
- **transactions**: Payment records and escrow

## Development Workflow

### Code Structure
```
skill-gate/
├── backend/
│   ├── src/
│   │   ├── controllers/    # Route handlers (TypeScript)
│   │   ├── middleware/     # Auth, validation, error handling (TypeScript)
│   │   ├── models/         # Database models (TypeScript)
│   │   ├── routes/         # API routes (TypeScript)
│   │   ├── services/       # Business logic (TypeScript)
│   │   ├── types/          # TypeScript type definitions
│   │   └── utils/          # Helper functions (TypeScript)
│   ├── knex/
│   │   ├── migrations/     # Database migrations
│   │   └── seeds/          # Database seeds
│   ├── tsconfig.json       # TypeScript configuration
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── components/     # Reusable UI components (TypeScript)
│   │   ├── pages/          # Page components (TypeScript)
│   │   ├── store/          # Redux store (TypeScript)
│   │   ├── services/       # API services (TypeScript)
│   │   ├── hooks/          # Custom hooks (TypeScript)
│   │   ├── types/          # TypeScript type definitions
│   │   └── utils/          # Helper functions (TypeScript)
│   ├── tsconfig.json       # TypeScript configuration
│   └── package.json
└── README.md
```

### Contributing
1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

### Testing
```bash
# Backend tests
cd backend && npm test

# Frontend tests
cd frontend && npm test

# Type checking
cd backend && npm run build
cd frontend && npm run type-check

# End-to-end tests
npm run test:e2e
```

## TypeScript Migration

The project has been fully migrated to TypeScript for enhanced type safety and developer experience:

### Backend TypeScript Features
- **Strict Type Checking**: All controllers, middleware, and routes are fully typed
- **Interface Definitions**: Comprehensive type definitions for all data models
- **Generic API Responses**: Typed API response structures
- **Enhanced Error Handling**: Type-safe error handling middleware

### Frontend TypeScript Features
- **React Components**: Fully typed React components and hooks
- **Redux Store**: Type-safe Redux slices and state management
- **API Services**: Typed API service functions
- **Custom Hooks**: Type-safe custom hooks with proper return types

### TypeScript Configuration
- **Backend**: `tsconfig.json` with strict mode and Node.js target
- **Frontend**: `tsconfig.json` with React JSX support and strict mode
- **Shared Types**: Common type definitions in `src/types/index.ts`

### Benefits
- **Type Safety**: Catch errors at compile time instead of runtime
- **Better IDE Support**: Enhanced autocompletion and refactoring
- **Code Documentation**: Types serve as documentation
- **Maintainability**: Easier to maintain and scale the codebase

## Deployment

### Production Setup
1. Set up production environment variables
2. Configure PostgreSQL and Redis
3. Build the frontend application
4. Deploy using Docker or traditional hosting
5. Set up SSL certificates
6. Configure monitoring and logging

### Environment Variables
Key environment variables for production:
- `NODE_ENV=production`
- `DATABASE_URL` - PostgreSQL connection string
- `REDIS_URL` - Redis connection string
- `JWT_SECRET` - JWT signing secret
- `STRIPE_SECRET_KEY` - Stripe API key
- `CLIENT_URL` - Frontend URL

## Security Features

- **Authentication**: JWT tokens with refresh mechanism
- **Authorization**: Role-based access control
- **Input Validation**: Request validation and sanitization
- **Rate Limiting**: API rate limiting to prevent abuse
- **HTTPS**: SSL/TLS encryption for all communications
- **Data Protection**: GDPR compliance measures
- **Payment Security**: PCI compliance through Stripe

## Monitoring and Logging

- **Application Logs**: Structured logging with Winston
- **Error Tracking**: Sentry integration for error monitoring
- **Performance Monitoring**: Response time and resource usage tracking
- **Database Monitoring**: Query performance and connection pooling
- **Health Checks**: API endpoints for service health monitoring

## Support

For support and questions:
- Create an issue in the repository
- Contact the development team
- Check the documentation for common issues

## License

This project is licensed under the MIT License - see the LICENSE file for details.

## Roadmap

### Phase 1 (MVP) ✅
- Basic authentication and user management
- Order creation and bidding system
- Basic chat functionality
- Admin panel

### Phase 2 (Enhancement) 🚧
- Payment processing with escrow
- Advanced learning module
- Mobile application
- Enhanced curator system

### Phase 3 (Optimization) 📋
- Performance optimization
- Advanced analytics
- AI-powered matching
- International expansion

---

Built with ❤️ for the freelance community
