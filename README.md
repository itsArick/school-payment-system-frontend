# School Payment Dashboard - Frontend

A modern, responsive React dashboard for managing school payments and transactions. Built with React, Vite, and Tailwind CSS.

## Live Demo
- **Frontend**: [https://school-payment-system-frontend.vercel.app](https://school-payment-system-frontend.vercel.app)
- **Backend API**: [https://school-payment-system-backend.onrender.com](https://school-payment-system-backend.onrender.com)

---

## Features

- **Modern UI/UX** - Clean, responsive design with dark mode support
- **Real-time Data** - Live transaction updates and status checking
- **Advanced Filtering** - Multi-parameter search and filter system
- **Interactive Tables** - Sortable columns with hover effects
- **Responsive Design** - Works perfectly on desktop, tablet, and mobile
- **Authentication** - JWT-based secure authentication
- **Data Visualization** - Transaction statistics and insights
- **Export Functionality** - Download transaction reports
- **Status Tracking** - Real-time payment status checking

## Tech Stack

- **React 18** - Modern React with hooks
- **Vite** - Lightning-fast build tool
- **Tailwind CSS** - Utility-first CSS framework
- **React Router** - Client-side routing
- **Axios** - HTTP client for API calls
- **Lucide React** - Beautiful icon library
- **date-fns** - Modern date utility library

## Prerequisites

- Node.js (v16 or higher)
- npm or yarn
- Backend API running (see backend documentation)

## Quick Start

### 1. Clone and Install
```bash
git clone <your-repo-url>
cd school-payment-frontend
npm install
```

### 2. Environment Configuration
Create `.env` file in the root directory:
```env
VITE_API_URL=http://localhost:5000/api
```

For production:
```env
VITE_API_URL=https://school-payment-system-backend.onrender.com/api
```

### 3. Development Mode
```bash
npm run dev
```

### 4. Build for Production
```bash
npm run build
```

### 5. Preview Production Build
```bash
npm run preview
```

## Available Scripts

```bash
npm run dev        # Start development server
npm run build      # Build for production
npm run preview    # Preview production build
npm run lint       # Lint code (if configured)
```

## Project Structure

```
src/
├── components/
│   ├── Layout.jsx              # Main application layout
│   ├── LoadingSpinner.jsx      # Loading component
│   ├── StatusBadge.jsx         # Status display component
│   └── TransactionTable.jsx    # Interactive data table
├── context/
│   └── AuthContext.jsx         # Authentication context
├── pages/
│   ├── Login.jsx               # Login page
│   ├── Dashboard.jsx           # Main dashboard
│   ├── Transactions.jsx        # Transactions management
│   ├── Schools.jsx             # School-wise transactions
│   └── StatusCheck.jsx         # Transaction status checker
├── utils/
│   ├── api.js                  # API client configuration
│   └── helpers.js              # Utility functions
├── App.jsx                     # Main App component
├── main.jsx                    # Application entry point
└── index.css                   # Global styles with Tailwind
```

## UI Components

### Layout System
- **Responsive sidebar** - Collapsible navigation for mobile
- **Top navigation** - User info and global actions
- **Dark mode toggle** - System-wide theme switching

### Data Display
- **Interactive tables** - Sorting, filtering, pagination
- **Status badges** - Color-coded transaction status
- **Statistics cards** - Key metrics and KPIs
- **Loading states** - Smooth loading animations

### Forms & Inputs
- **Search functionality** - Real-time search with debouncing
- **Multi-select filters** - Advanced filtering options
- **Form validation** - Client-side input validation

## Authentication

The app uses JWT-based authentication:

1. **Login Flow**:
   - User enters credentials
   - Backend validates and returns JWT token
   - Token stored in localStorage
   - Axios interceptor adds token to requests

2. **Protected Routes**:
   - All dashboard routes require authentication
   - Automatic redirect to login if unauthorized
   - Token expiry handling

3. **Demo Credentials**:
   ```
   Admin: admin@school.com / password123
   User: user@school.com / password123
   ```

## Pages Overview

### 1. Dashboard (`/`)
- **Overview statistics** - Total transactions, success rate, revenue
- **Recent transactions** - Last 10 transactions with quick actions
- **Key metrics** - Visual representation of important data

### 2. Transactions (`/transactions`)
- **Full transaction list** - Paginated table with all transactions
- **Advanced filtering** - Filter by status, school, date range
- **Search functionality** - Search by order ID or student name
- **Export options** - Download filtered data
- **Sorting** - Sort by any column (amount, date, status, etc.)

### 3. Schools (`/schools`)
- **School selection** - Dropdown to choose specific school
- **School statistics** - Transactions count, revenue, success rate
- **School-specific data** - Transactions filtered by selected school

### 4. Status Check (`/status-check`)
- **Order lookup** - Search by custom order ID
- **Detailed status** - Complete transaction information
- **Real-time updates** - Refresh to get latest status

## Features Deep Dive

### Advanced Table Features
- **Column sorting** - Click headers to sort ascending/descending
- **Hover effects** - Smooth animations on row hover
- **Responsive columns** - Adaptive layout for different screen sizes
- **Loading skeletons** - Smooth loading placeholders

### Filtering System
- **Multi-parameter filters** - Combine multiple filter criteria
- **URL persistence** - Filters maintained in URL for sharing
- **Real-time search** - Debounced search with instant results
- **Clear filters** - One-click filter reset

### State Management
- **Context API** - Global authentication state
- **Local state** - Component-specific data management
- **API integration** - Seamless backend communication

## Styling & Theming

### Tailwind CSS Classes
The project uses custom Tailwind utilities:

```css
/* Button styles */
.btn-primary    /* Primary action buttons */
.btn-secondary  /* Secondary action buttons */

/* Card layouts */
.card          /* Standard card layout */

/* Status badges */
.status-success  /* Green success badge */
.status-pending  /* Yellow pending badge */
.status-failed   /* Red failed badge */

/* Interactive elements */
.table-hover    /* Table row hover effects */
```

### Dark Mode
- **System preference detection** - Respects user's OS setting
- **Toggle switch** - Manual dark/light mode switching
- **Consistent theming** - All components support both modes

## Data Handling

### API Integration
```javascript
// Example API call
const fetchTransactions = async () => {
  const response = await api.get('/transactions', {
    params: {
      page: 1,
      limit: 10,
      sort: 'payment_time',
      order: 'desc'
    }
  });
  return response.data;
};
```

### Error Handling
- **Global error interceptor** - Handles 401 unauthorized automatically
- **User-friendly messages** - Clear error communication
- **Retry mechanisms** - Automatic token refresh on expiry

### Data Formatting
```javascript
// Currency formatting for Indian Rupee
formatCurrency(2500) // ₹2,500.00

// Date formatting
formatDate(new Date()) // 23 Apr 2024, 14:30
formatDateShort(new Date()) // 23 Apr 2024
```

## Performance Optimizations

### Code Splitting
- **Lazy loading** - Components loaded on demand
- **Route-based splitting** - Each page loaded separately

### Optimization Techniques
- **Debounced search** - Reduces API calls during typing
- **Memoized calculations** - Prevents unnecessary re-renders
- **Optimized re-renders** - Efficient state updates

### Caching Strategy
- **Token persistence** - Authentication state maintained
- **API response caching** - Reduces redundant requests

## Development Guidelines

### Code Style
- **ES6+ features** - Modern JavaScript syntax
- **Functional components** - React hooks over class components
- **Consistent naming** - camelCase for variables, PascalCase for components

### Component Structure
```javascript
// Standard component template
const ComponentName = ({ prop1, prop2 }) => {
  const [state, setState] = useState(initialValue);
  
  useEffect(() => {
    // Side effects
  }, [dependencies]);
  
  const handleAction = () => {
    // Event handlers
  };
  
  return (
    <div className="component-styles">
      {/* JSX content */}
    </div>
  );
};

export default ComponentName;
```

## Deployment

### Vercel Deployment (Current Setup)

**Environment Variables for Production:**
```env
VITE_API_URL=https://school-payment-system-backend.onrender.com/api
```

**Deployment Steps:**
1. Connect GitHub repository to Vercel
2. Set environment variables in Vercel dashboard
3. Configure build settings:
   - Build command: `npm run build`
   - Output directory: `dist`
4. Deploy automatically on push to main branch

### Alternative Deployment Options

#### Netlify
1. Build the project: `npm run build`
2. Drag `dist` folder to Netlify
3. Set environment variables in Netlify dashboard

#### AWS Amplify
1. Connect GitHub repository
2. Set build commands:
   - Build command: `npm run build`
   - Publish directory: `dist`
3. Add environment variables

## Testing

### Manual Testing Checklist
- [ ] Login/logout functionality
- [ ] Dashboard statistics loading
- [ ] Transaction table sorting
- [ ] Filtering and search
- [ ] Pagination navigation
- [ ] Status check functionality
- [ ] Responsive design on mobile
- [ ] Dark mode toggle
- [ ] Error handling

### Browser Compatibility
- Chrome (latest)
- Firefox (latest)
- Safari (latest)
- Edge (latest)

## Mobile Responsiveness

### Breakpoints
- **sm**: 640px and up
- **md**: 768px and up  
- **lg**: 1024px and up
- **xl**: 1280px and up

### Mobile Features
- **Collapsible sidebar** - Space-efficient navigation
- **Touch-friendly buttons** - Appropriate touch targets
- **Responsive tables** - Horizontal scrolling for data tables
- **Optimized forms** - Mobile-friendly input fields

## Troubleshooting

### Common Issues

1. **API Connection Failed**
   - Check if backend server is running
   - Verify VITE_API_URL in .env file
   - Check for CORS issues

2. **Authentication Issues**
   - Clear localStorage and retry login
   - Check token expiry
   - Verify backend JWT configuration

3. **Build Errors**
   - Delete node_modules and reinstall: `rm -rf node_modules package-lock.json && npm install`
   - Check for outdated dependencies: `npm audit`
   - Verify Node.js version compatibility

4. **Styling Issues**
   - Ensure Tailwind CSS is properly configured
   - Check for conflicting CSS rules
   - Verify PostCSS configuration

5. **Vercel Deployment Issues**
   - Check build logs in Vercel dashboard
   - Verify environment variables are set
   - Ensure build command and output directory are correct

## Future Enhancements

### Planned Features
- **Real-time notifications** - WebSocket integration
- **Advanced charts** - Data visualization with Chart.js
- **Bulk operations** - Multi-select transaction actions
- **Print functionality** - Printable transaction reports
- **Offline support** - Service worker implementation

### Performance Improvements
- **Virtual scrolling** - For large data sets
- **Image optimization** - Lazy loading and compression
- **Bundle optimization** - Tree shaking and code splitting

## Contributing

1. Fork the repository
2. Create feature branch: `git checkout -b feature/amazing-feature`
3. Commit changes: `git commit -m 'Add amazing feature'`
4. Push to branch: `git push origin feature/amazing-feature`
5. Open Pull Request

### Development Standards
- Follow existing code style
- Add comments for complex logic
- Test on multiple screen sizes
- Ensure accessibility compliance

## Support

For support and questions:
- Create an issue in the GitHub repository
- Check the inline code comments for documentation

---

**Built for School Payment Management System**
