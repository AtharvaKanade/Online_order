# Food Delivery App MVP

A minimal yet functional food delivery platform that connects users with restaurants for online food ordering.

## Features

- **User Authentication**: Secure registration and login with JWT
- **Role-based Access Control**: Different interfaces for customers, restaurant owners, and admins
- **Restaurant Management**: Restaurant owners can register and manage their outlets and menus
- **Menu Management**: Add, update, and manage dish listings with prices and descriptions
- **Order System**: Users can browse restaurants, add items to cart, and place orders
- **Order Tracking**: Real-time order status updates from placement to delivery
- **Responsive UI**: Modern React frontend with responsive design

## Tech Stack

### Backend

- Node.js with Express.js
- MongoDB for data storage
- JWT for authentication
- Role-based access control

### Frontend

- React with Vite
- Modern CSS for styling
- Responsive design

## Project Structure

```
/
├── backend/          # Node.js/Express API server
├── frontend/         # React application
└── README.md         # Project documentation
```

## Getting Started

### Prerequisites

- Node.js (v16 or higher)
- MongoDB (local installation or cloud service like MongoDB Atlas)
- npm or yarn package manager

### Installation

1. **Clone the repository**

   ```bash
   git clone <repository-url>
   cd food-delivery-mvp
   ```

2. **Backend Setup**

   ```bash
   cd backend
   npm install
   # Configure environment variables (see .env.example)
   npm start
   ```

3. **Frontend Setup**
   ```bash
   cd frontend
   npm install
   npm run dev
   ```

## Database Collections

- **Users**: Customer and restaurant owner accounts with role-based permissions
- **Restaurants**: Restaurant information, menus, and operational details
- **Orders**: Order history, status tracking, and customer information

## API Endpoints

### Authentication

- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login
- `GET /api/auth/profile` - Get user profile

### Restaurants

- `GET /api/restaurants` - List all restaurants
- `POST /api/restaurants` - Create new restaurant (restaurant owner only)
- `GET /api/restaurants/:id` - Get restaurant details
- `PUT /api/restaurants/:id` - Update restaurant (owner only)

### Orders

- `POST /api/orders` - Place new order
- `GET /api/orders` - Get user orders
- `PUT /api/orders/:id/status` - Update order status (restaurant owner only)

## Deployment

### Backend

- Railway
- Render
- Heroku

### Frontend

- Vercel
- Netlify

## Contributing

This MVP focuses on core functionality. Future enhancements may include:

- Payment integration
- Real-time delivery tracking
- Review and rating system
- Advanced search and filtering
- Mobile app development
