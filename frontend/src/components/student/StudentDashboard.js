import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { studentAPI } from '../../services/api';
import DashboardCard from '../common/DashboardCard';
import ProgressBar from '../common/ProgressBar';
import { BookOpen, Target, BarChart3, GraduationCap, Clock } from 'lucide-react';
import toast from 'react-hot-toast';

const StudentDashboard = () => {
  const navigate = useNavigate();
  const [dashboardData, setDashboardData] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchDashboardData = useCallback(async () => {
    try {
      const response = await studentAPI.getDashboard();
      const data = response.data;
      
      if (data.needsYearSelection) {
        navigate('/student/year-section');
        return;
      }
      
      setDashboardData(data);
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
      toast.error('Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  }, [navigate]);

  useEffect(() => {
    fetchDashboardData();
  }, [fetchDashboardData]);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  if (!dashboardData) {
    return (
      <div className="text-center py-8">
        <p className="text-gray-500">Failed to load dashboard data</p>
      </div>
    );
  }

  const { student, stats } = dashboardData;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">
          Welcome, {student.name}!
        </h1>
        <p className="mt-1 text-sm text-gray-600">
          {student.year ? `${student.year}${student.year === 1 ? 'st' : student.year === 2 ? 'nd' : student.year === 3 ? 'rd' : 'th'} Year` : 'Year not set'} - Section {student.section || 'Not set'} | Track your syllabus progress
        </p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
        <DashboardCard
          title="My Subjects"
          value={stats.totalSubjects}
          icon={BookOpen}
          color="blue"
          subtitle="Current Semester"
        />
        <DashboardCard
          title="Average Progress"
          value={`${stats.averageProgress}%`}
          icon={BarChart3}
          color="green"
          subtitle="Overall Completion"
        />
        <DashboardCard
          title="Exam Preparation"
          value="View"
          icon={Target}
          color="purple"
          subtitle="Study Recommendations"
          onClick={() => navigate('/student/exam-prep')}
        />
      </div>

      {/* Overall Progress */}
      <div className="bg-white shadow rounded-lg">
        <div className="px-4 py-5 sm:p-6">
          <h3 className="text-lg leading-6 font-medium text-gray-900 mb-4">
            Overall Progress
          </h3>
          <ProgressBar percentage={stats.averageProgress} size="lg" />
          <div className="mt-4 text-center">
            <p className="text-sm text-gray-600">
              You have completed {stats.averageProgress}% of your syllabus across all subjects
            </p>
          </div>
        </div>
      </div>

      {/* Subject-wise Progress */}
      <div className="bg-white shadow rounded-lg">
        <div className="px-4 py-5 sm:p-6">
          <h3 className="text-lg leading-6 font-medium text-gray-900 mb-4">
            Subject-wise Progress
          </h3>
          {stats.subjectProgress.length === 0 ? (
            <div className="text-center py-8">
              <BookOpen className="mx-auto h-12 w-12 text-gray-400" />
              <h3 className="mt-2 text-sm font-medium text-gray-900">No subjects found</h3>
              <p className="mt-1 text-sm text-gray-500">
                Subjects will appear here once faculty uploads the syllabus.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {stats.subjectProgress.map((subject, index) => (
                <div 
                  key={index} 
                  className="border border-gray-200 rounded-lg p-4 hover:bg-gray-50 cursor-pointer transition-colors"
                  onClick={() => navigate(`/student/subjects/${subject.code}`)}
                >
                  <div className="flex items-center justify-between mb-2">
                    <div>
                      <h4 className="text-sm font-medium text-gray-900">{subject.subject}</h4>
                      <p className="text-xs text-gray-500">{subject.code}</p>
                    </div>
                    <span className="text-sm text-gray-500">
                      {subject.completed}/{subject.total} topics
                    </span>
                  </div>
                  <ProgressBar percentage={subject.percentage} showLabel={false} />
                  <div className="mt-2 flex justify-between text-xs text-gray-500">
                    <span>{subject.percentage}% completed</span>
                    <span>{subject.total - subject.completed} remaining</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Quick Actions */}
      <div className="bg-white shadow rounded-lg">
        <div className="px-4 py-5 sm:p-6">
          <h3 className="text-lg leading-6 font-medium text-gray-900 mb-4">
            Quick Actions
          </h3>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
            <button 
              onClick={() => navigate('/student/subjects')}
              className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-primary-600 hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500"
            >
              <BookOpen className="h-4 w-4 mr-2" />
              View Subjects
            </button>
            <button 
              onClick={() => navigate('/student/progress')}
              className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-green-600 hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500"
            >
              <BarChart3 className="h-4 w-4 mr-2" />
              Progress Details
            </button>
            <button 
              onClick={() => navigate('/student/exam-prep')}
              className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-purple-600 hover:bg-purple-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-purple-500"
            >
              <Target className="h-4 w-4 mr-2" />
              Exam Prep
            </button>
            <button 
              onClick={() => navigate('/student/study-planner')}
              className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-orange-600 hover:bg-orange-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-orange-500"
            >
              <Clock className="h-4 w-4 mr-2" />
              Study Planner
            </button>
            <div className="inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-500 bg-gray-100 cursor-not-allowed">
              <GraduationCap className="h-4 w-4 mr-2" />
              Year/Section (Admin Only)
            </div>
          </div>
        </div>
      </div>

      {/* Study Tips */}
      <div className="bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-200 rounded-lg">
        <div className="px-4 py-5 sm:p-6">
          <div className="flex items-center">
            <Clock className="h-6 w-6 text-blue-600 mr-3" />
            <div>
              <h3 className="text-lg font-medium text-blue-900">Study Tip</h3>
              <p className="text-sm text-blue-700 mt-1">
                {stats.averageProgress < 50 
                  ? "You're behind schedule. Consider dedicating more time to catch up with the syllabus."
                  : stats.averageProgress < 80
                  ? "Good progress! Keep up the consistent study routine to stay on track."
                  : "Excellent progress! You're well ahead of schedule. Consider helping classmates or diving deeper into topics."
                }
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default StudentDashboard;