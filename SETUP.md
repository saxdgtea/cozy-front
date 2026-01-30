# CozyCommerce Setup Guide

This guide will help you set up and run the CozyCommerce frontend application.

## Quick Start

### 1. Install Dependencies

```bash
cd frontend
npm install
```

### 2. Configure Environment

Copy the example environment file:

```bash
cp .env.example .env.local
```

Edit `.env.local` and set your API URL:

```env
NEXT_PUBLIC_API_URL=http://localhost:3001/api
```

### 3. Run Development Server

```bash
npm run dev
```

Visit http://localhost:3000

## Detailed Setup

### Environment Variables

| Variable | Description | Example |
|----------|-------------|---------|
| `NEXT_PUBLIC_API_URL` | Backend API URL | `http://localhost:3001/api` |

### Available Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Start development server |
| `npm run build` | Build for production |
| `npm start` | Start production server |
| `npm run lint` | Run ESLint |
| `npm run type-check` | Check TypeScript types |

## Default Credentials

After setting up the backend, you can create an admin account through the registration flow or seed the database with default credentials.

## Features Overview

### For Customers
- Browse products by category
- Search products
- Add to cart/wishlist
- Checkout with M-Pesa
- Track orders
- Manage profile

### For Admins
- Dashboard with analytics
- Manage products (add/edit/delete)
- Manage categories
- Process orders
- Create coupons
- Manage blog posts
- View customer list

## Component Library

The application includes a comprehensive set of reusable components:

- **Button** - Primary, secondary, outline, ghost, danger variants
- **Input** - Text inputs with labels and error handling
- **Select** - Dropdown select component
- **Textarea** - Multi-line text input
- **Card** - Container components (Card, CardHeader, CardTitle, CardBody, CardFooter)
- **Badge** - Status badges with color variants
- **Modal** - Dialog/modal component
- **Spinner** - Loading indicators

## State Management

The application uses React Context API for global state:

- **AuthContext** - User authentication state
- **CartContext** - Shopping cart state with localStorage sync
- **WishlistContext** - Wishlist state with localStorage sync
- **UIContext** - UI state (theme, sidebar, mobile menu)

## Styling

### Custom Design Tokens

```typescript
// Primary Colors
primary: '#2563eb'
primary-hover: '#1d4ed8'

// Backgrounds
background-light: '#f8fafc'
background-dark: '#0f172a'

// Spacing
border-radius: '0.5rem'
```

### Dark Mode

Toggle dark mode using the theme button in the header. Theme preference is saved to localStorage.

## Browser Support

- Chrome (latest)
- Firefox (latest)
- Safari (latest)
- Edge (latest)

## Getting Help

If you encounter issues:

1. Check the console for error messages
2. Verify backend API is running
3. Ensure environment variables are set correctly
4. Try clearing cache: `rm -rf .next`
