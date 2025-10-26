import React from 'react';
import { NavLink } from 'react-router-dom';
import { 
  Home, 
  Users, 
  BookOpen, 
  Calendar, 
  FileText, 
  BarChart3, 
  Upload,
  CheckSquare,
  Target,
  GraduationCap
} from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';

const Sidebar = ({ isOpen, onClose }) => {
  const { user } = useAuth();

  const getNavigationItems = () => {
    switch (user?.role) {
      case 'admin':
        return [
          { name: 'Dashboard', href: '/admin/dashboard', icon: Home },
          { name: 'Years & Sections', href: '/admin/years-sections', icon: Calendar },
          { name: 'Semesters', href: '/admin/semesters', icon: BookOpen },
          { name: 'Subjects', href: '/admin/subjects', icon: FileText },
          { name: 'Faculty', href: '/admin/faculty', icon: Users },
          { name: 'Students', href: '/admin/students', icon: GraduationCap },
          { name: 'Reports', href: '/admin/reports', icon: BarChart3 }
        ];
      case 'faculty':
        return [
          { name: 'Dashboard', href: '/faculty/dashboard', icon: Home },
          { name: 'My Subjects', href: '/faculty/subjects', icon: BookOpen },
          { name: 'Upload Syllabus', href: '/faculty/upload-syllabus', icon: Upload },
          { name: 'Daily Update', href: '/faculty/daily-update', icon: CheckSquare },
          { name: 'Progress Analytics', href: '/faculty/analytics', icon: BarChart3 }
        ];
      case 'student':
        return [
          { name: 'Dashboard', href: '/student/dashboard', icon: Home },
          { name: 'My Subjects', href: '/student/subjects', icon: BookOpen },
          { name: 'Syllabus Progress', href: '/student/progress', icon: BarChart3 },
          { name: 'Exam Preparation', href: '/student/exam-prep', icon: Target },
          { name: 'Study Planner', href: '/student/study-planner', icon: Calendar }
        ];
      default:
        return [];
    }
  };

  const navigationItems = getNavigationItems();

  return (
    <>
      {/* Mobile backdrop */}
      {isOpen && (
        <div 
          className="fixed inset-0 bg-gray-600 bg-opacity-75 z-20 md:hidden"
          onClick={onClose}
        />
      )}

      {/* Sidebar */}
      <div className={`
        fixed inset-y-0 left-0 z-30 w-64 bg-gray-900 transform transition-transform duration-300 ease-in-out
        md:translate-x-0 md:static md:inset-0
        ${isOpen ? 'translate-x-0' : '-translate-x-full'}
      `}>
        <div className="flex flex-col h-full">
          <div className="flex items-center justify-center h-16 bg-gray-800">
            <span className="text-white text-lg font-semibold">
              {user?.role?.charAt(0).toUpperCase() + user?.role?.slice(1)} Panel
            </span>
          </div>

          <nav className="flex-1 px-2 py-4 space-y-2">
            {navigationItems.map((item) => (
              <NavLink
                key={item.name}
                to={item.href}
                className={({ isActive }) =>
                  `group flex items-center px-2 py-2 text-sm font-medium rounded-md transition-colors ${
                    isActive
                      ? 'bg-gray-800 text-white'
                      : 'text-gray-300 hover:bg-gray-700 hover:text-white'
                  }`
                }
                onClick={() => window.innerWidth < 768 && onClose()}
              >
                <item.icon className="mr-3 h-5 w-5" />
                {item.name}
              </NavLink>
            ))}
          </nav>

          <div className="p-4 border-t border-gray-700">
            <div className="text-gray-400 text-sm">
              <p>Logged in as:</p>
              <p className="font-medium text-white">{user?.name}</p>
              <p className="text-xs capitalize">{user?.role}</p>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default Sidebar;