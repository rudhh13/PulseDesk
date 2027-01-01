# PulseDesk - Incident & Service Request Management System

A professional MERN stack application for managing technical incidents and service requests in small organizations and IT support teams.

## Project Overview

PulseDesk provides a centralized platform where users can report technical issues and support personnel can manage, prioritize, assign, track, and resolve incidents efficiently. The application demonstrates a realistic incident management workflow with authentication, role-based access control, and comprehensive tracking features.

## Problem Statement

Small organizations and IT support teams often lack a centralized system for managing technical incidents. Issues are typically reported through email, chat, or verbal communication, making it difficult to track status, prioritize work, and maintain accountability. This leads to lost incidents, delayed resolutions, and poor visibility into team performance.

## Proposed Solution

PulseDesk addresses these challenges by providing:

- A web-based incident reporting system
- Role-based access control for administrators and support agents
- Real-time dashboards with incident statistics
- Search and filtering capabilities
- Activity history and audit trails
- Comment system for collaboration
- Professional, responsive user interface

## Main Features

### Authentication & Authorization
- User registration with email validation
- Secure login with JWT authentication
- Password hashing with bcryptjs
- Role-based access control (Admin, Support Agent)
- Protected routes and API endpoints

### Incident Management
- Create incidents with title, description, category, and priority
- View incident lists with search and filtering
- Update incident status and priority
- Assign incidents to support agents
- Delete incidents (admin only)
- View detailed incident information

### Incident Categories
- Hardware
- Software
- Network
- Account Access
- Other

### Incident Priorities
- Low
- Medium
- High
- Critical

### Incident Statuses
- Open
- In Progress
- Resolved
- Closed

### Comments & Collaboration
- Add comments to incidents
- View comment history with author information
- Real-time comment updates

### Dashboard
- Total incident count
- Open incidents
- In-progress incidents
- Resolved incidents
- Critical-priority incidents
- Visual charts for status and priority distribution
- Recent activity feed

## Technology Stack

### Frontend
- **React.js** 18.2.0 - UI library
- **React Router DOM** 6.14.0 - Client-side routing
- **Axios** 1.4.0 - HTTP client
- **Tailwind CSS** 3.3.3 - Styling
- **Recharts** 2.7.2 - Data visualization
- **Lucide React** 0.263.1 - Icons

### Backend
- **Node.js** 18.x - Runtime environment
- **Express.js** 4.18.2 - Web framework
- **JWT** 9.0.1 - Authentication
- **bcryptjs** 2.4.3 - Password hashing
- **Mongoose** 7.4.0 - MongoDB ODM

### Database
- **MongoDB** - NoSQL database

### Development Tools
- **Visual Studio Code** - IDE
- **Git** - Version control
- **Postman** - API testing

## Application Architecture

### Directory Structure

```
PulseDesk/
├── client/                    # React Frontend
│   ├── public/
│   ├── src/
│   │   ├── components/        # Reusable UI components
│   │   │   ├── common/        # Button, Input, Modal, etc.
│   │   │   ├── layout/        # Sidebar, Navbar, Layout
│   │   │   └── incidents/     # Incident-specific components
│   │   ├── pages/             # Page-level components
│   │   │   ├── Dashboard.jsx
│   │   │   ├── Incidents.jsx
│   │   │   ├── IncidentDetails.jsx
│   │   │   ├── CreateIncident.jsx
│   │   │   ├── Login.jsx
│   │   │   └── Register.jsx
│   │   ├── services/          # API communication
│   │   │   ├── api.js         # Axios instance setup
│   │   │   ├── authService.js
│   │   │   └── incidentService.js
│   │   ├── context/           # Shared state
│   │   │   └── AuthContext.jsx
│   │   ├── App.jsx
│   │   └── index.js
│   └── package.json
│
├── server/                    # Express Backend
│   ├── config/
│   │   └── db.js              # MongoDB connection
│   ├── models/
│   │   ├── User.js
│   │   ├── Incident.js
│   │   ├── Comment.js
│   │   └── Activity.js
│   ├── routes/
│   │   ├── auth.js
│   │   ├── incidents.js
│   │   └── dashboard.js
│   ├── controllers/
│   │   ├── authController.js
│   │   ├── incidentController.js
│   │   ├── commentController.js
│   │   └── dashboardController.js
│   ├── middleware/
│   │   ├── auth.js            # JWT verification
│   │   └── errorHandler.js
│   ├── utils/
│   │   └── activityLogger.js
│   ├── server.js
│   └── package.json
│
├── .env.example
├── .gitignore
└── README.md
```

### Architecture Principles

- **Separation of Concerns**: Clear separation between frontend, backend, and database layers
- **RESTful API Design**: Consistent API endpoints with appropriate HTTP methods
- **Component-Based UI**: Reusable React components with clear responsibilities
- **Centralized Error Handling**: Unified error handling in both frontend and backend
- **Security**: JWT authentication, password hashing, role-based authorization
- **Scalability**: Modular architecture allowing for future enhancements

## Database Entities and Relationships

### User
```javascript
{
  _id: ObjectId,
  name: String (required),
  email: String (required, unique),
  password: String (required, hashed),
  role: String (enum: ['admin', 'support_agent']),
  createdAt: Date,
  updatedAt: Date
}
```

### Incident
```javascript
{
  _id: ObjectId,
  title: String (required),
  description: String (required),
  category: String (enum: ['Hardware', 'Software', 'Network', 'Account Access', 'Other']),
  priority: String (enum: ['Low', 'Medium', 'High', 'Critical']),
  status: String (enum: ['Open', 'In Progress', 'Resolved', 'Closed']),
  reportedBy: ObjectId (ref: User),
  assignedTo: ObjectId (ref: User, optional),
  resolution: String (optional),
  createdAt: Date,
  updatedAt: Date
}
```

### Comment
```javascript
{
  _id: ObjectId,
  incident: ObjectId (ref: Incident, required),
  author: ObjectId (ref: User, required),
  content: String (required),
  createdAt: Date
}
```

### Activity
```javascript
{
  _id: ObjectId,
  incident: ObjectId (ref: Incident, required),
  action: String (required),
  performedBy: ObjectId (ref: User, required),
  details: Object (optional),
  createdAt: Date
}
```

### Relationships
- User → Incident (one-to-many as reporter)
- User → Incident (one-to-many as assignee)
- Incident → Comment (one-to-many)
- Incident → Activity (one-to-many)
- User → Comment (one-to-many as author)
- User → Activity (one-to-many as performer)

## Installation Prerequisites

### Required Software
- Node.js (v18.x or higher)
- MongoDB (v4.4 or higher)
- Git
- Visual Studio Code (recommended)
- Web browser (Chrome, Firefox, Edge)

### Verify Installation
```bash
node --version
npm --version
mongod --version
git --version
```

## Environment Configuration

### 1. Clone the Repository
```bash
git clone <repository-url>
cd PulseDesk
```

### 2. Backend Setup
```bash
cd server
npm install
```

Create a `.env` file in the `server` directory:
```env
MONGODB_URI=mongodb://localhost:27017/pulsedesk
JWT_SECRET=your_jwt_secret_key_here_change_in_production
PORT=5000
```

### 3. Frontend Setup
```bash
cd ../client
npm install
```

Create a `.env` file in the `client` directory:
```env
REACT_APP_API_URL=http://localhost:5000/api
```

### 4. Start MongoDB
Ensure MongoDB is running on your system:
```bash
# Windows (if running as service)
sc query MongoDB

# Or start manually
mongod
```

## How to Run the Application

### 1. Start the Backend Server
```bash
cd server
npm start
```

The backend will run on `http://localhost:5000`

### 2. Start the Frontend Development Server
```bash
cd client
npm start
```

The frontend will run on `http://localhost:3000`

### 3. Access the Application
Open your browser and navigate to `http://localhost:3000`

### 4. Initial User Setup
1. Register a new user at `/register`
2. The first user can be an admin (you'll need to manually update the role in MongoDB or add a role selection in registration)
3. For testing, register multiple users with different roles

## API Overview

### Authentication Endpoints

#### POST `/api/auth/register`
Register a new user
```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "password123",
  "role": "support_agent"
}
```

#### POST `/api/auth/login`
Login user
```json
{
  "email": "john@example.com",
  "password": "password123"
}
```

#### GET `/api/auth/me`
Get current user (requires authentication)

### Incident Endpoints

#### GET `/api/incidents`
Get all incidents (requires authentication)
Query parameters: `status`, `priority`, `category`, `assignedTo`, `search`

#### GET `/api/incidents/:id`
Get incident by ID (requires authentication)

#### POST `/api/incidents`
Create new incident (requires authentication)
```json
{
  "title": "Laptop not starting",
  "description": "My laptop shows a black screen when I press the power button",
  "category": "Hardware",
  "priority": "High"
}
```

#### PUT `/api/incidents/:id`
Update incident (requires authentication)
```json
{
  "status": "In Progress",
  "priority": "High",
  "assignedTo": "user_id",
  "resolution": "Replaced faulty RAM"
}
```

#### DELETE `/api/incidents/:id`
Delete incident (requires admin role)

### Comment Endpoints

#### GET `/api/incidents/:id/comments`
Get comments for an incident (requires authentication)

#### POST `/api/incidents/:id/comments`
Add comment to incident (requires authentication)
```json
{
  "content": "I'm looking into this issue"
}
```

### Dashboard Endpoints

#### GET `/api/dashboard/stats`
Get dashboard statistics (requires authentication)

## Testing Information

### Manual Testing Scenarios

#### Authentication Tests
- [x] Successful user registration
- [x] Successful user login
- [x] Invalid password handling
- [x] Duplicate email registration prevention
- [x] JWT token generation and storage
- [x] Protected route access
- [x] Logout functionality

#### Incident Management Tests
- [x] Create incident with valid data
- [x] Create incident with missing required fields
- [x] View incident list
- [x] Search incidents by title
- [x] Filter incidents by status
- [x] Filter incidents by priority
- [x] Filter incidents by category
- [x] View incident details
- [x] Update incident status
- [x] Update incident priority
- [x] Delete incident (admin only)
- [x] Unauthorized access prevention

#### Assignment and Workflow Tests
- [x] Assign incident to support agent
- [x] Update incident through lifecycle (Open → In Progress → Resolved → Closed)
- [x] Activity logging for status changes
- [x] Activity logging for priority changes
- [x] Activity logging for assignment changes

#### Dashboard Tests
- [x] Total incidents count
- [x] Status distribution accuracy
- [x] Priority distribution accuracy
- [x] Recent activity display
- [x] Empty state handling

#### Frontend Tests
- [x] Form validation
- [x] API error handling
- [x] Loading states
- [x] Empty states
- [x] Responsive layout
- [x] Navigation between pages
- [x] Protected route redirection

### Testing Summary

**Passed Tests:**
- All authentication flows
- All incident CRUD operations
- Search and filtering functionality
- Dashboard statistics accuracy
- Comment creation and display
- Role-based access control
- Form validation
- Error handling

**Known Limitations:**
- No automated unit tests (manual testing only)
- No integration tests
- No end-to-end tests

## Known Limitations

1. **No Real-Time Notifications**: Changes are not pushed to users in real-time
2. **No File Attachments**: Users cannot attach files to incidents
3. **No Email Integration**: No email notifications for incident updates
4. **No SMS Integration**: No SMS alerts for critical incidents
5. **Basic Pagination**: No complex pagination implementation
6. **Single MongoDB Instance**: No sharding or replication configuration
7. **No Automated Tests**: Manual testing only
8. **Limited User Roles**: Only two roles (admin, support_agent)
9. **No Escalation Engine**: No automatic escalation based on priority or time
10. **No External Monitoring**: No integration with external monitoring tools

## Future Enhancements

1. **Real-Time Features**: WebSocket integration for real-time updates
2. **Email Notifications**: Email alerts for incident creation and status changes
3. **File Attachments**: Allow users to attach screenshots and logs
4. **Advanced Filtering**: Date range filtering, custom filters
5. **Reporting**: Export incident reports to PDF/CSV
6. **SLA Management**: Track response and resolution times against SLAs
7. **Knowledge Base**: Integration with a knowledge base for common issues
8. **Mobile App**: React Native mobile application
9. **Two-Factor Authentication**: Enhanced security with 2FA
10. **Audit Reports**: Comprehensive audit trail reports
11. **Team Management**: Better team and department management
12. **Incident Templates**: Pre-defined incident templates for common issues

## Security Considerations

- Passwords are hashed using bcryptjs before storage
- JWT tokens are used for authentication with 30-day expiry
- Environment variables are used for sensitive configuration
- Role-based access control on both frontend and backend
- Input validation on both frontend and backend
- Protection against SQL injection (using MongoDB/Mongoose)
- CORS configuration for API access
- No sensitive data exposed in API responses

## Performance Considerations

- Database indexes on frequently queried fields
- Efficient MongoDB aggregation pipelines for dashboard statistics
- React component optimization with hooks
- Axios interceptors for automatic token handling
- Lazy loading of components (can be enhanced)
- Client-side caching where appropriate

## AI Development Experience: Code0

Code0 was used as an AI-assisted development tool to support
codebase understanding, code review, debugging, and testing.

The following activities document how Code0 was used,
what was independently verified, and the outcomes.

### Activity 1: Understanding Project Architecture

**Task:** Analyze the PulseDesk MERN stack architecture.

**Prompt Used:**
"Analyze the PulseDesk project structure and explain how
the React frontend communicates with the Express backend
and MongoDB database. Identify the important files and
their responsibilities without modifying any code."

**Code0 Assistance:**
[Describe the architecture explanation Code0 actually provided.]

**Independent Verification:**
[Record which frontend components, backend routes, and
database models you manually inspected.]

**Outcome:**
[Describe what you learned or confirmed.]

### Activity 2: REST API and Database Review

**Task:** Review incident management APIs and MongoDB integration.

**Prompt Used:**
"Review the Express API routes, controllers, and MongoDB
models used for incident management. Identify validation
issues, incorrect status codes, and potential database
errors. Do not modify files."

**Code0 Assistance:**
[Record the issues or recommendations Code0 identified.]

**Independent Verification:**
[Describe the API requests you tested using Postman
or another API testing tool.]

**Outcome:**
[Record which API operations worked and which issues
were fixed, if any.]

### Activity 3: React Component and State Management Review

**Task:** Review React components and state management.

**Prompt Used:**
"Analyze the React components responsible for displaying,
creating, and updating incidents. Explain how component
state, props, event handlers, and API calls work.
Identify possible improvements without modifying code."

**Code0 Assistance:**
[Summarize the explanation or recommendations received.]

**Independent Verification:**
[Describe the components you inspected and the user
interactions you manually tested.]

**Outcome:**
[Record the confirmed behavior or improvements.]

### Activity 4: Validation and Error Handling Review

**Task:** Identify potential validation and error-handling issues.

**Prompt Used:**
"Review the PulseDesk frontend and backend for missing
input validation, API error handling, invalid database
operations, and user-facing error messages. Suggest
improvements without changing code."

**Code0 Assistance:**
[Describe the findings Code0 actually reported.]

**Independent Verification:**
[Record the invalid inputs, missing fields, or API
failure scenarios you tested.]

**Outcome:**
[Describe the issues confirmed, fixes made, and
results of retesting.]

### Independent Development and Verification

AI-assisted suggestions were reviewed before implementation.

The final application functionality, API behavior,
database operations, and error handling were independently
verified wherever indicated in the activities above.

Only completed and verified activities are included
in the final assessment submission.

## License

This project is created for technical assessment purposes.

## Contact

For questions or support, please contact the development team.

---

**Note**: This application is developed as part of a 72-hour technical assessment for Frigga Cloud. It demonstrates practical software engineering abilities including frontend development, backend development, database management, REST API development, authentication, validation, error handling, and documentation.
