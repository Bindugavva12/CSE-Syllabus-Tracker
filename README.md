# CSE Academic Syllabus & Progress Tracker Portal

A comprehensive full-stack web application for tracking syllabus coverage in the Computer Science Engineering (CSE) department. This portal provides role-based access for Admin, Faculty, and Students with real-time progress tracking and notifications.

## 🚀 Features

### Admin Features
- Manage Years (1st–4th) and Sections (A/B/C)
- Manage Semesters and Subjects
- Assign Faculty to Subjects
- View overall syllabus progress across all subjects, semesters, years, and sections
- Generate PDF/CSV reports
- Receive notifications when Faculty haven't updated syllabus

### Faculty Features
- View assigned subjects for CSE department
- Upload syllabus topics/chapters with total hours or weightage
- Daily update of topics covered with progress tracking
- View subject-wise completion percentage and pending topics
- Receive notifications/reminders for pending syllabus updates

### Student Features
- Select Year (1–4) and Section (A/B/C) after login
- View subjects for their current semester
- Track topic-wise syllabus coverage (Completed/Pending)
- Visual dashboards with progress bars, charts, and completion percentages
- Exam preparation suggestions with remaining syllabus vs days left
- Recommended daily coverage targets
- Receive notifications for syllabus updates and pending topics

## 🛠 Tech Stack

### Backend
- **Node.js** with Express.js
- **MongoDB** with Mongoose ODM
- **JWT** for authentication
- **bcryptjs** for password hashing
- **CORS** for cross-origin requests
- **Express Validator** for input validation

### Frontend
- **React.js** with functional components and hooks
- **React Router DOM** for navigation
- **Tailwind CSS** for styling
- **Axios** for API calls
- **React Hot Toast** for notifications
- **Lucide React** for icons
- **Chart.js** with React Chart.js 2 for data visualization

## 📁 Project Structure

```
cse-syllabus-tracker/
├── backend/
│   ├── config/
│   │   └── database.js
│   ├── controllers/
│   │   ├── adminController.js
│   │   ├── authController.js
│   │   ├── facultyController.js
│   │   ├── notificationController.js
│   │   └── studentController.js
│   ├── middleware/
│   │   └── auth.js
│   ├── models/
│   │   ├── Notification.js
│   │   ├── Progress.js
│   │   ├── Section.js
│   │   ├── Semester.js
│   │   ├── Subject.js
│   │   ├── Topic.js
│   │   ├── User.js
│   │   └── Year.js
│   ├── routes/
│   │   ├── admin.js
│   │   ├── auth.js
│   │   ├── faculty.js
│   │   ├── notifications.js
│   │   └── student.js
│   ├── .env
│   ├── package.json
│   └── server.js
├── frontend/
│   ├── public/
│   │   └── index.html
│   ├── src/
│   │   ├── components/
│   │   │   ├── admin/
│   │   │   │   ├── AdminDashboard.js
│   │   │   │   └── YearsSectionsManagement.js
│   │   │   ├── common/
│   │   │   │   ├── DashboardCard.js
│   │   │   │   ├── Layout.js
│   │   │   │   ├── Navbar.js
│   │   │   │   ├── ProgressBar.js
│   │   │   │   └── Sidebar.js
│   │   │   ├── faculty/
│   │   │   │   ├── DailyUpdate.js
│   │   │   │   ├── FacultyDashboard.js
│   │   │   │   └── UploadSyllabus.js
│   │   │   └── student/
│   │   │       ├── ExamPreparation.js
│   │   │       ├── StudentDashboard.js
│   │   │       └── SyllabusProgress.js
│   │   ├── contexts/
│   │   │   └── AuthContext.js
│   │   ├── pages/
│   │   │   ├── Login.js
│   │   │   ├── Register.js
│   │   │   └── YearSectionSelection.js
│   │   ├── services/
│   │   │   └── api.js
│   │   ├── App.js
│   │   ├── index.css
│   │   └── index.js
│   ├── package.json
│   └── tailwind.config.js
└── README.md
```

## 🚀 Installation & Setup

### Prerequisites
- Node.js (v14 or higher)
- MongoDB (local or cloud instance)
- npm or yarn package manager

### Backend Setup

1. Navigate to the backend directory:
```bash
cd backend
```

2. Install dependencies:
```bash
npm install
```

3. Create a `.env` file with the following variables:
```env
NODE_ENV=development
PORT=5000
MONGODB_URI=mongodb://localhost:27017/cse_syllabus_tracker
JWT_SECRET=your_jwt_secret_key_here_make_it_long_and_secure
```

4. Start the backend server:
```bash
npm run dev
```

The backend server will run on `http://localhost:5000`

### Frontend Setup

1. Navigate to the frontend directory:
```bash
cd frontend
```

2. Install dependencies:
```bash
npm install
```

3. Create a `.env` file (optional):
```env
REACT_APP_API_URL=http://localhost:5000
```

4. Start the frontend development server:
```bash
npm start
```

The frontend will run on `http://localhost:3000`

## 🔐 Demo Accounts

The application includes demo credentials for testing:

- **Admin**: admin@cse.edu / admin123
- **Faculty**: faculty@cse.edu / faculty123  
- **Student**: student@cse.edu / student123

## 📊 Database Schema

### Core Models

- **User**: Stores admin, faculty, and student information
- **Year**: Academic years (1st-4th)
- **Section**: Class sections (A/B/C) linked to years
- **Semester**: Semester information linked to years
- **Subject**: Subjects linked to semesters with faculty assignment
- **Topic**: Individual syllabus topics with hours and progress
- **Progress**: Student progress tracking per subject
- **Notification**: System notifications for users

## 🎯 Key Features Implementation

### Role-Based Access Control
- JWT-based authentication
- Route protection based on user roles
- Dynamic navigation menus per role

### Real-Time Progress Tracking
- Faculty can update topic progress daily
- Students see real-time syllabus completion
- Visual progress bars and charts

### Notification System
- Automatic notifications for syllabus updates
- Reminders for pending updates
- Real-time notification badges

### Exam Preparation
- Personalized study recommendations
- Daily target calculations
- Priority-based subject suggestions

### Responsive Design
- Mobile-first approach with Tailwind CSS
- Responsive dashboards and forms
- Touch-friendly interface

## 🔧 API Endpoints

### Authentication
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login
- `GET /api/auth/profile` - Get user profile

### Admin Routes
- `GET /api/admin/dashboard` - Admin dashboard stats
- `POST /api/admin/years` - Create academic year
- `POST /api/admin/sections` - Create class section
- `POST /api/admin/subjects` - Create subject
- `POST /api/admin/assign-faculty` - Assign faculty to subject

### Faculty Routes
- `GET /api/faculty/dashboard` - Faculty dashboard stats
- `GET /api/faculty/subjects` - Get assigned subjects
- `POST /api/faculty/upload-syllabus` - Upload syllabus topics
- `PUT /api/faculty/topics/progress` - Update topic progress

### Student Routes
- `GET /api/student/dashboard` - Student dashboard
- `GET /api/student/subjects` - Get student subjects
- `GET /api/student/subjects/:id/progress` - Get subject progress
- `GET /api/student/exam-preparation` - Get exam prep data

## 🚀 Deployment

### Backend Deployment
1. Set up MongoDB Atlas or use local MongoDB
2. Configure environment variables for production
3. Deploy to platforms like Heroku, Railway, or DigitalOcean

### Frontend Deployment
1. Build the React app: `npm run build`
2. Deploy to platforms like Netlify, Vercel, or AWS S3

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feature-name`
3. Commit changes: `git commit -am 'Add feature'`
4. Push to branch: `git push origin feature-name`
5. Submit a pull request

## 📝 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🆘 Support

For support and questions:
- Create an issue in the GitHub repository
- Contact the development team

## 🔮 Future Enhancements

- PDF/CSV report generation
- Email notifications
- Advanced analytics with charts
- Mobile app development
- Integration with LMS platforms
- Automated backup system
- Multi-language support

---

**Built with ❤️ for CSE Academic Excellence**