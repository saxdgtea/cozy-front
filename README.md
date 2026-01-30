# CozyCommerce Frontend

A modern e-commerce frontend built with Next.js 14, TypeScript, and Tailwind CSS.

## Tech Stack

- **Framework**: Next.js 14 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **State Management**: React Context API + Zustand
- **API Communication**: Axios with interceptors
- **Form Handling**: React Hook Form + Zod
- **Icons**: Material Symbols Outlined

## Prerequisites

- Node.js 18+ and npm/yarn/pnpm
- Backend API running on the configured port

## Installation

1. **Navigate to the frontend directory:**
   ```bash
   cd frontend
   ```

2. **Install dependencies:**
   ```bash
   npm install
   # or
   yarn install
   # or
   pnpm install
   ```

3. **Set up environment variables:**

   Copy `.env.example` to `.env.local`:
   ```bash
   cp .env.example .env.local
   ```

   Update the values in `.env.local`:
   ```env
   NEXT_PUBLIC_API_URL=http://localhost:3001/api
   ```

## Development

Start the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Building for Production

```bash
npm run build
npm start
# or
yarn build
yarn start
# or
pnpm build
pnpm start
```

## Project Structure

```
frontend/
├── public/              # Static assets
├── src/
│   ├── app/            # Next.js App Router pages
│   │   ├── admin/      # Admin dashboard pages
│   │   ├── dashboard/  # Customer dashboard pages
│   │   ├── shop/       # Shop page
│   │   ├── cart/       # Shopping cart
│   │   ├── checkout/   # Checkout flow
│   │   ├── product/    # Product detail pages
│   │   ├── signin/     # Sign in page
│   │   ├── signup/     # Sign up page
│   │   ├── layout.tsx  # Root layout
│   │   └── page.tsx    # Homepage
│   ├── components/
│   │   ├── ui/         # Reusable UI components
│   │   └── layout/     # Layout components (Header, Footer)
│   ├── contexts/       # React Context providers
│   │   ├── AuthContext.tsx
│   │   ├── CartContext.tsx
│   │   ├── WishlistContext.tsx
│   │   └── UIContext.tsx
│   ├── hooks/          # Custom React hooks
│   ├── lib/            # Utility functions
│   │   ├── api-client.ts
│   │   └── utils.ts
│   ├── store/          # Zustand stores
│   ├── styles/         # Global styles
│   └── types/          # TypeScript type definitions
├── .env.example        # Environment variables template
├── next.config.ts      # Next.js configuration
├── tailwind.config.ts  # Tailwind CSS configuration
├── tsconfig.json       # TypeScript configuration
└── package.json        # Dependencies and scripts
```

## Features

### Customer Features
- Product browsing with filtering and sorting
- Product search
- Shopping cart with localStorage persistence
- Wishlist functionality
- User authentication (JWT)
- Checkout with M-Pesa payment integration
- Order history
- User profile management

### Admin Features
- Dashboard with statistics
- Product management (CRUD)
- Category management
- Order management
- User management
- Coupon management
- Blog management

## Design System

The application uses a custom design system defined in `tailwind.config.ts`:

- **Primary Color**: Blue (#2563eb)
- **Background (Light)**: Slate (#f8fafc)
- **Background (Dark)**: Slate (#0f172a)
- **Border Radius**: 0.5rem (8px)
- **Font Family**: Inter (default) and Material Symbols for icons

## API Integration

The frontend communicates with the backend using Axios. The API client is configured in `src/lib/api-client.ts`:

- Automatic token injection
- Token refresh on 401 responses
- Consistent error handling

## Authentication Flow

1. User signs in/signs up
2. Access token stored in localStorage
3. Token included in all API requests
4. Automatic token refresh on expiration

## Payment Integration

- **M-Pesa**: STK Push for mobile payments
- **Card**: Stripe integration (optional)

## Deployment

### Vercel (Recommended)

1. Push your code to GitHub
2. Import project in Vercel
3. Add environment variables
4. Deploy

### Docker

```bash
docker build -t cozycommerce-frontend .
docker run -p 3000:3000 -e NEXT_PUBLIC_API_URL=your-api-url cozycommerce-frontend
```

## Troubleshooting

### Build Errors

If you encounter build errors:

1. Clear Next.js cache: `rm -rf .next`
2. Reinstall dependencies: `rm -rf node_modules && npm install`
3. Check TypeScript errors: `npm run type-check`

### API Connection Issues

1. Verify `NEXT_PUBLIC_API_URL` is correct
2. Ensure backend is running
3. Check CORS settings on backend

## License

MIT
