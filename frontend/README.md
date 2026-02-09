# Frontend Application - Next.js Task Manager

Modern, responsive task management web application built with Next.js 16+ App Router, TypeScript, and Tailwind CSS.

## Features

- ✅ User authentication (signup/signin) with JWT tokens
- ✅ Protected dashboard with user-specific tasks
- ✅ Create, read, update, and delete tasks
- ✅ Toggle task completion status
- ✅ Responsive design (mobile, tablet, desktop)
- ✅ Real-time form validation
- ✅ Error handling and loading states

## Tech Stack

- **Framework**: Next.js 16+ (App Router)
- **Language**: TypeScript 5.x
- **Styling**: Tailwind CSS 4.x
- **Authentication**: Better Auth (JWT-based)
- **HTTP Client**: Axios
- **Form Validation**: Zod + react-hook-form
- **State Management**: React hooks (useState, useEffect)

## Prerequisites

- Node.js 18+ or 20+
- npm or yarn
- Backend API running at `http://localhost:8000` (FastAPI)

## Installation

1. **Install dependencies**:
   ```bash
   npm install
   ```

2. **Configure environment variables**:

   Copy `.env.local.example` to `.env.local` and update values:
   ```bash
   cp .env.local.example .env.local
   ```

   Edit `.env.local`:
   ```env
   # Backend API Base URL
   NEXT_PUBLIC_API_URL=http://localhost:8000

   # JWT Secret (MUST match backend BETTER_AUTH_SECRET)
   BETTER_AUTH_SECRET=dev-secret-key-replace-in-production-min-32-chars
   ```

## Development

1. **Start the development server**:
   ```bash
   npm run dev
   ```

2. **Open your browser**:
   Navigate to [http://localhost:3000](http://localhost:3000)

3. **Development workflow**:
   - The app will hot-reload on file changes
   - TypeScript errors will show in the terminal
   - Tailwind CSS classes are processed automatically

## Building for Production

1. **Create production build**:
   ```bash
   npm run build
   ```

2. **Start production server**:
   ```bash
   npm start
   ```

3. **Production optimizations**:
   - Static page generation where possible
   - Optimized JavaScript bundles
   - CSS minification and tree-shaking
   - Image optimization

## Project Structure

```
frontend/
├── src/
│   ├── app/                    # Next.js App Router pages
│   │   ├── (auth)/            # Public auth routes
│   │   │   ├── signin/        # Sign in page
│   │   │   └── signup/        # Sign up page
│   │   ├── (protected)/       # Protected routes
│   │   │   └── dashboard/     # Task dashboard
│   │   ├── tasks/             # Tasks page
│   │   ├── layout.tsx         # Root layout
│   │   ├── page.tsx           # Landing page
│   │   └── globals.css        # Global styles
│   ├── components/            # React components
│   │   ├── TaskForm.tsx       # Task creation/edit form
│   │   ├── TaskItem.tsx       # Individual task display
│   │   └── TaskList.tsx       # Task list with filtering
│   ├── lib/                   # Utilities and configurations
│   │   ├── api.ts             # API client with JWT handling
│   │   ├── auth.ts            # Auth utilities (token storage)
│   │   └── auth/
│   │       └── better-auth.ts # Better Auth configuration
│   ├── types/                 # TypeScript type definitions
│   │   └── task.ts            # Task entity types
│   └── middleware.ts          # Route protection middleware
├── .env.local                 # Environment variables (gitignored)
├── .env.local.example         # Environment template
├── next.config.js             # Next.js configuration
├── tailwind.config.js         # Tailwind CSS configuration
├── tsconfig.json              # TypeScript configuration
└── package.json               # Dependencies
```

## API Integration

The frontend communicates with the FastAPI backend via REST API:

### Authentication Endpoints
- `POST /api/auth/signup` - Create new user account
- `POST /api/auth/signin` - Sign in and receive JWT token

### Task Endpoints (Protected)
- `GET /api/tasks` - Get all tasks for authenticated user
- `POST /api/tasks` - Create new task
- `PUT /api/tasks/{id}` - Update task
- `PATCH /api/tasks/{id}/complete` - Toggle task completion
- `DELETE /api/tasks/{id}` - Delete task

All protected endpoints require `Authorization: Bearer <token>` header.

## Testing

### Manual Testing Checklist

**User Story 1 - Authentication**:
- [ ] Visit `/signup`, create account with email/password
- [ ] Verify auto-signin and redirect to dashboard
- [ ] Sign out, then sign in with credentials
- [ ] Try accessing `/dashboard` without auth (should redirect to signin)

**User Story 2 - View Dashboard**:
- [ ] Sign in and verify tasks are displayed
- [ ] Create tasks via backend, refresh, verify they appear
- [ ] Sign in as different user, verify data isolation

**User Story 3 - Create Tasks**:
- [ ] Click "Create Task", enter title and description
- [ ] Verify task appears immediately in dashboard
- [ ] Test validation by submitting empty title

**User Story 4 - Edit Tasks**:
- [ ] Click edit on a task, modify details, save
- [ ] Verify changes persist after page refresh
- [ ] Test cancel button discards changes

**User Story 5 - Toggle Completion**:
- [ ] Click checkbox to mark task complete
- [ ] Verify visual changes (strikethrough, badge)
- [ ] Refresh page, verify state persists

**User Story 6 - Delete Tasks**:
- [ ] Click delete, confirm in dialog
- [ ] Verify task removed from list
- [ ] Test cancel button keeps task

**User Story 7 - Logout**:
- [ ] Click logout button
- [ ] Verify redirect to signin
- [ ] Try accessing protected pages (should redirect)

**User Story 8 - Responsive Design**:
- [ ] Test at 320px width (mobile)
- [ ] Test at 768px width (tablet)
- [ ] Test at 1024px+ width (desktop)
- [ ] Verify all features accessible on all sizes

## Deployment

### Vercel (Recommended)

1. **Push code to GitHub**:
   ```bash
   git add .
   git commit -m "Frontend implementation complete"
   git push origin 004-nextjs-frontend
   ```

2. **Deploy to Vercel**:
   - Visit [vercel.com](https://vercel.com)
   - Import your GitHub repository
   - Configure environment variables:
     - `NEXT_PUBLIC_API_URL`: Your production API URL
     - `BETTER_AUTH_SECRET`: Strong secret key (32+ characters)
   - Deploy

3. **Update backend CORS**:
   Add your Vercel domain to backend CORS allowed origins.

### Docker

1. **Create Dockerfile**:
   ```dockerfile
   FROM node:20-alpine AS builder
   WORKDIR /app
   COPY package*.json ./
   RUN npm ci
   COPY . .
   RUN npm run build

   FROM node:20-alpine AS runner
   WORKDIR /app
   ENV NODE_ENV production
   COPY --from=builder /app/next.config.js ./
   COPY --from=builder /app/public ./public
   COPY --from=builder /app/.next ./.next
   COPY --from=builder /app/node_modules ./node_modules
   COPY --from=builder /app/package.json ./package.json
   EXPOSE 3000
   CMD ["npm", "start"]
   ```

2. **Build and run**:
   ```bash
   docker build -t task-manager-frontend .
   docker run -p 3000:3000 -e NEXT_PUBLIC_API_URL=http://api:8000 task-manager-frontend
   ```

### Environment Variables for Production

```env
# Production API URL (HTTPS recommended)
NEXT_PUBLIC_API_URL=https://api.yourdomain.com

# Strong secret key (minimum 32 characters)
BETTER_AUTH_SECRET=your-production-secret-key-min-32-chars-random-string

# Optional: Better Auth URL if different from API
NEXT_PUBLIC_BETTER_AUTH_URL=https://auth.yourdomain.com
```

## Troubleshooting

### Build Errors

**"Module not found"**:
```bash
rm -rf node_modules package-lock.json
npm install
```

**TypeScript errors**:
```bash
npm run build
# Check terminal output for specific errors
```

### Runtime Errors

**"Failed to load tasks"**:
- Verify backend API is running
- Check `NEXT_PUBLIC_API_URL` in `.env.local`
- Check browser console for CORS errors

**"Unauthorized" errors**:
- Verify JWT token is being sent (check Network tab)
- Check token hasn't expired
- Verify `BETTER_AUTH_SECRET` matches backend

**Redirect loops**:
- Clear browser localStorage
- Check middleware.ts logic
- Verify auth token storage

## Contributing

1. Create a feature branch from `main`
2. Make changes following the existing code style
3. Test all user stories manually
4. Run production build: `npm run build`
5. Create pull request with description

## License

ISC

## Support

For issues or questions, please create an issue in the GitHub repository.
