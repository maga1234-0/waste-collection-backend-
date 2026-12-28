# Waste Collection Platform - Backend API

Node.js/Express backend for the Waste Collection and Environmental Reporting Platform.

## Setup Instructions

### 1. Install Dependencies

```bash
npm install
```

### 2. Configure Supabase

1. Go to [https://supabase.com](https://supabase.com) and create a free account
2. Create a new project
3. Go to **Settings > API** and copy:
   - Project URL
   - `anon` public key
   - `service_role` secret key
4. Go to **SQL Editor** and run the SQL from `database/schema.sql`
5. Go to **Storage** and create a bucket named `report-photos`:
   - Make it **public**
   - Set max file size to 5MB

### 3. Configure Environment Variables

Copy `.env.example` to `.env`:

```bash
cp .env.example .env
```

Fill in your values:

```env
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_ANON_KEY=your_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key

JWT_SECRET=generate_a_random_32_character_string

PORT=5000
NODE_ENV=development
FRONTEND_URL=http://localhost:5173

# For Gmail (you need an App Password, not your regular password)
EMAIL_SERVICE=gmail
EMAIL_USER=your_email@gmail.com
EMAIL_PASSWORD=your_16_digit_app_password
```

#### How to get Gmail App Password:
1. Enable 2-Step Verification on your Google account
2. Go to [https://myaccount.google.com/apppasswords](https://myaccount.google.com/apppasswords)
3. Generate an app password for "Mail"
4. Copy the 16-digit password (no spaces) into EMAIL_PASSWORD

### 4. Run the Server

Development mode (auto-reload):
```bash
npm run dev
```

Production mode:
```bash
npm start
```

The API will run on `http://localhost:5000`

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/profile` - Get current user profile (requires auth)

### Reports
- `POST /api/reports` - Create new report (with photo upload)
- `GET /api/reports` - Get all reports (filterable by status, type)
- `GET /api/reports/my-reports` - Get current user's reports
- `GET /api/reports/:id` - Get specific report
- `PATCH /api/reports/:id/status` - Update report status (collector/admin only)
- `PATCH /api/reports/:id/assign` - Assign report to collector (admin only)

### Schedules
- `POST /api/schedules` - Create schedule (admin only)
- `GET /api/schedules` - Get all schedules
- `GET /api/schedules/my-area` - Get schedules for user's area
- `PUT /api/schedules/:id` - Update schedule (admin only)
- `DELETE /api/schedules/:id` - Delete schedule (admin only)

### Recycling Points
- `POST /api/recycling` - Create recycling point (admin only)
- `GET /api/recycling` - Get all recycling points
- `PUT /api/recycling/:id` - Update recycling point (admin only)
- `DELETE /api/recycling/:id` - Delete recycling point (admin only)

### Admin
- `GET /api/admin/users` - Get all users (admin only)
- `GET /api/admin/collectors` - Get all active collectors (admin only)
- `PATCH /api/admin/users/:id/status` - Activate/deactivate user (admin only)
- `GET /api/admin/analytics` - Get platform analytics (admin only)

## User Roles

- **resident**: Can create reports, view own reports, view schedules and recycling points
- **collector**: Can view and update report status, view assigned reports
- **admin**: Full access to all features, user management, analytics

## Deployment to Render

1. Push your code to GitHub
2. Go to [https://render.com](https://render.com)
3. Create a new **Web Service**
4. Connect your GitHub repository
5. Configure:
   - **Build Command**: `npm install`
   - **Start Command**: `npm start`
   - Add all environment variables from `.env`
6. Deploy

Your API will be available at `https://your-app-name.onrender.com`

## Testing

You can test the API using:
- Postman
- Thunder Client (VS Code extension)
- cURL

Example register request:
```bash
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "resident@example.com",
    "password": "password123",
    "name": "John Doe",
    "role": "resident",
    "phone": "+1234567890",
    "address": "123 Main St, City"
  }'
```

## Security Notes

- Never commit `.env` file to Git
- Use strong JWT_SECRET (minimum 32 characters)
- Use App Passwords for Gmail, not your main password
- Keep Supabase service_role key secret (it has admin access)
