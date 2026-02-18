# Frontend Setup Guide

## Quick Start

### 1. Prerequisites
- Node.js 14+ and npm
- Modern web browser (Chrome, Firefox, Safari, Edge)

### 2. Installation

```bash
cd frontend

# Install dependencies
npm install
```

### 3. Environment Configuration

```bash
# Create .env.local file (optional)
echo 'VITE_API_BASE_URL=http://localhost:8000' > .env.local
```

### 4. Development Server

```bash
# Start Vite dev server
npm run dev

# Server runs at http://localhost:3000
```

### 5. Production Build

```bash
# Build for production
npm run build

# Output in 'dist' folder
# Preview production build
npm run preview
```

## File Structure

```
frontend/
├── src/
│   ├── api/
│   │   ├── client.js          # Axios API client
│   │   └── index.js           # API endpoints
│   ├── components/
│   │   ├── Header.jsx         # Navigation header
│   │   ├── JobCard.jsx        # Job listing card
│   │   └── ProtectedRoute.jsx # Auth protection
│   ├── pages/
│   │   ├── HomePage.jsx       # Home page
│   │   ├── LoginPage.jsx      # Login page
│   │   ├── RegisterPage.jsx   # Registration page
│   │   ├── JobsPage.jsx       # Jobs listing
│   │   ├── JobDetailsPage.jsx # Job details
│   │   ├── CreateProfilePage.jsx # Profile creation
│   │   └── ApplicationsPage.jsx  # My applications
│   ├── stores/
│   │   └── index.js           # Zustand stores
│   ├── utils/
│   │   └── toast.js           # Toast notifications
│   ├── App.jsx                # Main app component
│   ├── main.jsx               # Entry point
│   └── index.css              # Global styles
├── public/                    # Static assets
├── index.html                 # HTML template
├── vite.config.js             # Vite configuration
├── tailwind.config.js         # Tailwind configuration
├── postcss.config.js          # PostCSS configuration
├── package.json               # Dependencies
└── .gitignore
```

## Key Technologies

| Technology | Version | Purpose |
|------------|---------|---------|
| React | 18.2.0 | UI framework |
| React Router | 6.18.0 | Client-side routing |
| Vite | 5.0.0 | Build tool |
| Tailwind CSS | 3.3.0 | Styling |
| Zustand | 4.4.0 | State management |
| Axios | 1.6.0 | HTTP client |
| React Hot Toast | 2.4.1 | Notifications |
| Lucide Icons | 0.292.0 | Icons |

## State Management (Zustand)

Store locations: `src/stores/index.js`

### Auth Store
```javascript
const { user, token, isAuthenticated, login, logout, hasProfile } = useAuthStore()
```

### Job Store
```javascript
const { jobs, totalJobs, setJobs, setLoading } = useJobStore()
```

### Application Store
```javascript
const { applications, addApplication } = useApplicationStore()
```

## API Integration

API client at `src/api/index.js` with automatic:
- Token injection for authenticated requests
- Error handling and redirects
- Response/request interceptors

### Usage Example
```javascript
import { authAPI, jobsAPI } from '../api'

// Login
const response = await authAPI.login({ email, password })

// Search jobs
const jobs = await jobsAPI.searchJobs({ search, location })
```

## Routing

Routes defined in `App.jsx`:
- `/` - Home page
- `/login` - Login
- `/register` - Register
- `/jobs` - Job listing
- `/jobs/:jobId` - Job details
- `/profile/create` - Profile creation
- `/applications` - My applications

Protected routes require authentication and profile.

## Component Structure

### Page Components
- Handle data fetching
- Manage page-level state
- Coordinate child components

### UI Components
- Reusable and composable
- Accept props for customization
- Handle their own styling

### Example: JobCard Component
```javascript
<JobCard
  job={jobObject}
  onApply={handleApply}
/>
```

## Styling with Tailwind CSS

### Available Colors
- `text-blue-600` - Primary text
- `bg-blue-50` - Light backgrounds
- `border-gray-300` - Borders
- Custom colors in `tailwind.config.js`

### Responsive Design
```javascript
// Mobile-first responsive classes
<div className="w-full md:w-1/2 lg:w-1/3">
```

## Forms & Validation

Using HTML5 validation with Pydantic schema verification on backend:

```javascript
<input
  type="email"
  required
  className="px-4 py-2 border rounded-lg"
/>
```

## Error Handling

Toast notifications for user feedback:

```javascript
import { notifySuccess, notifyError } from '../utils/toast'

try {
  await authAPI.login(credentials)
  notifySuccess('Login successful!')
} catch (error) {
  notifyError(error.response?.data?.detail || 'Login failed')
}
```

## Performance Optimization

### Code Splitting
React Router enables automatic code splitting per route.

### Image Optimization
Use optimized image formats (WebP, AVIF).

### Bundle Analysis
```bash
npm i -D rollup-plugin-visualizer
# Configure in vite.config.js
```

## Development Workflow

### Hot Module Replacement (HMR)
Changes automatically reflect in browser during development.

### Browser DevTools
- React DevTools extension
- Redux DevTools (for Zustand debugging)
- Network tab for API monitoring

## Testing

### Setup Testing Library
```bash
npm i -D vitest @testing-library/react @testing-library/jest-dom
```

### Example Test
```javascript
import { render, screen } from '@testing-library/react'
import Header from '../components/Header'

test('renders header', () => {
  render(<Header />)
  expect(screen.getByText('We-Job')).toBeInTheDocument()
})
```

Run tests:
```bash
npm test
```

## Deployment

### Vercel (Recommended)

1. Install Vercel CLI:
```bash
npm i -g vercel
```

2. Deploy:
```bash
vercel
```

3. Set environment variables in Vercel dashboard:
```
VITE_API_BASE_URL=https://api.we-job.com
```

### Netlify

1. Connect repository via Netlify dashboard
2. Build command: `npm run build`
3. Publish directory: `dist`

### Manual Deployment

```bash
# Build
npm run build

# Deploy 'dist' folder to your hosting
# (GitHub Pages, AWS S3, etc.)
```

### Environment Variables

Create `.env.production` for production:
```
VITE_API_BASE_URL=https://api.production.com
```

## Troubleshooting

### Port 3000 Already in Use
```bash
npm run dev -- --port 3001
```

### API Connection Issues
1. Verify backend is running
2. Check `VITE_API_BASE_URL` in network tab
3. Check CORS configuration in backend
4. Verify token is in localStorage

### Build Size Issues
```bash
npm run build -- --analyze
# Look for large dependencies
npm ls <package-name>
```

### Module Not Found Errors
```bash
# Clear node_modules and reinstall
rm -rf node_modules
npm install
```

## Browser Support

- Chrome/Edge: Latest 2 versions
- Firefox: Latest 2 versions
- Safari: Latest 2 versions
- Mobile browsers: Latest versions

## Security Best Practices

✅ **Implemented:**
- Token stored in localStorage (alternative: httpOnly cookies)
- API requests include Authorization header
- Protected routes check authentication
- Form input validation
- XSS protection via React

✅ **For Production:**
- Use HTTPS only
- Set secure CORS policies
- Implement rate limiting on API
- Use httpOnly cookies for tokens if possible
- Implement CSRF protection
- Regular security audits

## Performance Metrics

Monitor with:
```javascript
import { performance } from '../utils/performance'
performance.measure('page-load')
```

Using Lighthouse in Chrome DevTools for scoring.

## Additional Resources

- [React Documentation](https://react.dev)
- [Vite Documentation](https://vitejs.dev)
- [Tailwind CSS](https://tailwindcss.com)
- [React Router](https://reactrouter.com)
- [Zustand](https://github.com/pmndrs/zustand)
