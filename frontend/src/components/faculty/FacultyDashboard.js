import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { facultyAPI } from '../../services/api';
import DashboardCard from '../common/DashboardCard';
import ProgressBar from '../common/ProgressBar';
import { BookOpen, CheckCircle, Clock, BarChart3 } from 'lucide-react';
import toast from 'react-hot-toast';

const FacultyDashboard = () => {
  const navigate = useNavigate();
  const [stats, setStats] = useState({
    totalSubjects: 0,
    totalTopics: 0,
    completedTopics: 0,
    overallProgress: 0,
    subjectProgress: []
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardStats();
  }, []);

  const fetchDashboardStats = async () => {
    try {
      const response = await facultyAPI.getDashboard();
      setStats(response.data.stats);
    } catch (error) {
      console.error('Error fetching dashboard stats:', error);
      toast.error('Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Faculty Dashboard</h1>
        <p className="mt-1 text-sm text-gray-600">
          Manage your subjects and track syllabus progress
        </p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
        <DashboardCard
          title="My Subjects"
          value={stats.totalSubjects}
          icon={BookOpen}
          color="blue"
          subtitle="Assigned Subjects"
        />
        <DashboardCard
          title="Total Topics"
          value={stats.totalTopics}
          icon={Clock}
          color="purple"
          subtitle="Syllabus Topics"
        />
        <DashboardCard
          title="Completed"
          value={stats.completedTopics}
          icon={CheckCircle}
          color="green"
          subtitle="Topics Covered"
        />
        <DashboardCard
          title="Overall Progress"
          value={`${stats.overallProgress}%`}
          icon={BarChart3}
          color="indigo"
          subtitle="Syllabus Coverage"
        />
      </div>

      {/* Overall Progress */}
      <div className="bg-white shadow rounded-lg">
        <div className="px-4 py-5 sm:p-6">
          <h3 className="text-lg leading-6 font-medium text-gray-900 mb-4">
            Overall Syllabus Progress
          </h3>
          <ProgressBar percentage={stats.overallProgress} size="lg" />
          <div className="mt-4 flex justify-between text-sm text-gray-600">
            <span>{stats.completedTopics} topics completed</span>
            <span>{stats.totalTopics - stats.completedTopics} topics remaining</span>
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
              <h3 className="mt-2 text-sm font-medium text-gray-900">No subjects assigned</h3>
              <p className="mt-1 text-sm text-gray-500">
                Contact admin to get subjects assigned to you.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {stats.subjectProgress.map((subject, index) => (
                <div key={index} className="border border-gray-200 rounded-lg p-4">
                  <div className="flex items-center justify-between mb-2">
                    <h4 className="text-sm font-medium text-gray-900">{subject.subject}</h4>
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
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <button 
              onClick={() => navigate('/faculty/subjects')}
              className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-primary-600 hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500"
            >
              <BookOpen className="h-4 w-4 mr-2" />
              View My Subjects
            </button>
            <button 
              onClick={() => navigate('/faculty/upload-syllabus')}
              className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-green-600 hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500"
            >
              <Clock className="h-4 w-4 mr-2" />
              Upload Syllabus
            </button>
            <button 
              onClick={() => navigate('/faculty/daily-update')}
              className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-purple-600 hover:bg-purple-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-purple-500"
            >
              <CheckCircle className="h-4 w-4 mr-2" />
              Daily Update
            </button>
            <button 
              onClick={() => navigate('/faculty/analytics')}
              className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
            >
              <BarChart3 className="h-4 w-4 mr-2" />
              Analytics
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default FacultyDashboard;