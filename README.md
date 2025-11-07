# CineMatch Frontend

A modern movie matching application built with React, TypeScript, and Vite that allows users to discover movies through swiping, similar to dating apps. Users can set their preferences, swipe through movie recommendations powered by TMDB API, and find matches with friends.

## Features

- **User Authentication**: Secure login and registration system
- **Movie Preferences**: Customize movie recommendations by genre and runtime preferences
- **Swipe Interface**: Tinder-like swiping mechanism for movie discovery
- **Friend Matching**: Connect with friends and find movie matches together
- **Real-time Updates**: Live matching notifications and friend request alerts
- **Responsive Design**: Mobile-first design with Tailwind CSS
- **TMDB Integration**: Pulls movie data from The Movie Database API

## Tech Stack

### Frontend Framework

- **React 18** - Modern React with hooks and functional components
- **TypeScript** - Type-safe development
- **Vite** - Fast build tool and development server

### UI Components & Styling

- **shadcn/ui** - High-quality UI components built on Radix UI
- **Tailwind CSS** - Utility-first CSS framework
- **Lucide React** - Beautiful icon library
- **Sonner** - Toast notifications

### State Management & Data Fetching

- **TanStack Query** - Powerful data synchronization for React
- **React Router** - Client-side routing
- **React Query** - Server state management

### Development Tools

- **ESLint** - Code linting
- **Playwright** - End-to-end testing
- **TypeScript ESLint** - TypeScript linting rules

### External APIs

- **TMDB API** - Movie database and recommendations
- **Custom Backend API** - User management, swiping, and friend matching

## Project Structure

```
src/
├── components/          # Reusable UI components
│   ├── ui/             # shadcn/ui components
│   ├── AuthForm.tsx    # Login/registration form
│   ├── MovieCard.tsx   # Movie display card
│   ├── MatchScreen.tsx # Match notification screen
│   └── ...
├── pages/              # Route components
│   ├── Index.tsx       # Main app logic
│   ├── FriendsPage.tsx # Friend management
│   ├── SwipePage.tsx   # Swipe interface
│   └── ...
├── services/           # API integration
│   ├── api.ts          # Backend API calls
│   └── tmdb.ts         # TMDB API service
├── types/              # TypeScript type definitions
└── hooks/              # Custom React hooks
```

## Getting Started

### Prerequisites

- Node.js 18+
- npm or yarn

### Installation

1. Clone the repository:

```bash
git clone <repository-url>
cd cinematch-frontend
```

2. Install dependencies:

```bash
npm install
```

3. Create environment file and add your TMDB API key:

```bash
cp .env.example .env
# Add VITE_TMDB_API_KEY=your_tmdb_api_key_here
```

4. Start the development server:

```bash
npm run dev
```

The application will be available at `http://localhost:5173`.

### Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run build:dev` - Build for development
- `npm run preview` - Preview production build
- `npm run lint` - Run ESLint
- `npm run test:e2e` - Run end-to-end tests with Playwright
- `npm run test:e2e:ui` - Run tests with Playwright UI
- `npm run test:e2e:headed` - Run tests in headed mode

## Usage

1. **Authentication**: Sign up or log in to access the app
2. **Set Preferences**: Choose your favorite movie genres and runtime preferences
3. **Start Swiping**: Browse through movie recommendations and swipe right to like
4. **Find Matches**: Get notified when you match with friends on the same movies
5. **Manage Friends**: Add friends and see pending friend requests

## Testing

The project includes Playwright for end-to-end testing. Tests are located in the `tests/` directory.

To run tests:

```bash
# Run all tests
npm run test:e2e

# Run tests with UI
npm run test:e2e:ui

# Run tests in headed mode (visible browser)
npm run test:e2e:headed
```

## Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## License

This project is licensed under the MIT License - see the LICENSE file for details.
