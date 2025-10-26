import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { adminAPI } from '../../services/api';
import DashboardCard from '../common/DashboardCard';
import { Users, BookOpen, Calendar, FileText, GraduationCap, UserCheck } from 'lucide-react';
import toast from 'react-hot-toast';

const AdminDashboard = () => {
  const navigate = useNavigate();
  const [stats, setStats] = useState({
    totalYears: 0,
    totalSections: 0,
    totalSubjects: 0,
    totalFaculty: 0,
    totalStudents: 0
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardStats();
  }, []);

  const fetchDashboardStats = async () => {
    try {
      const response = await adminAPI.getDashboard();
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
        <h1 className="text-2xl font-bold text-gray-900">Admin Dashboard</h1>
        <p className="mt-1 text-sm text-gray-600">
          Overview of CSE Academic Syllabus & Progress Tracker Portal
        </p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
        <DashboardCard
          title="Total Years"
          value={stats.totalYears}
          icon={Calendar}
          color="blue"
          subtitle="Academic Years"
        />
        <DashboardCard
          title="Total Sections"
          value={stats.totalSections}
          icon={Users}
          color="green"
          subtitle="Class Sections"
        />
        <DashboardCard
          title="Total Subjects"
          value={stats.totalSubjects}
          icon={BookOpen}
          color="purple"
          subtitle="CSE Subjects"
        />
        <DashboardCard
          title="Faculty Members"
          value={stats.totalFaculty}
          icon={UserCheck}
          color="indigo"
          subtitle="Teaching Staff"
        />
        <DashboardCard
          title="Students"
          value={stats.totalStudents}
          icon={GraduationCap}
          color="yellow"
          subtitle="Enrolled Students"
        />
        <DashboardCard
          title="Reports"
          value="Generate"
          icon={FileText}
          color="red"
          subtitle="Academic Reports"
        />
      </div>

      {/* Quick Actions */}
      <div className="bg-white shadow rounded-lg">
        <div className="px-4 py-5 sm:p-6">
          <h3 className="text-lg leading-6 font-medium text-gray-900 mb-4">
            Quick Actions
          </h3>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <button 
              onClick={() => navigate('/admin/years-sections')}
              className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-primary-600 hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500"
            >
              <Calendar className="h-4 w-4 mr-2" />
              Manage Years
            </button>
            <button 
              onClick={() => navigate('/admin/subjects')}
              className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-green-600 hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500"
            >
              <BookOpen className="h-4 w-4 mr-2" />
              Manage Subjects
            </button>
            <button 
              onClick={() => navigate('/admin/faculty')}
              className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-purple-600 hover:bg-purple-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-purple-500"
            >
              <UserCheck className="h-4 w-4 mr-2" />
              Manage Faculty
            </button>
            <button 
              onClick={() => navigate('/admin/reports')}
              className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-red-600 hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500"
            >
              <FileText className="h-4 w-4 mr-2" />
              Generate Reports
            </button>
          </div>
        </div>
      </div>

      {/* Recent Activity */}
      <div className="bg-white shadow rounded-lg">
        <div className="px-4 py-5 sm:p-6">
          <h3 className="text-lg leading-6 font-medium text-gray-900 mb-4">
            System Overview
          </h3>
          <div className="space-y-4">
            <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
              <div>
                <p className="text-sm font-medium text-gray-900">Academic Structure</p>
                <p className="text-sm text-gray-600">
                  {stats.totalYears} Years, {stats.totalSections} Sections, {stats.totalSubjects} Subjects
                </p>
              </div>
              <div className="text-right">
                <p className="text-sm text-gray-500">Status</p>
                <p className="text-sm font-medium text-green-600">Active</p>
              </div>
            </div>
            
            <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
              <div>
                <p className="text-sm font-medium text-gray-900">User Management</p>
                <p className="text-sm text-gray-600">
                  {stats.totalFaculty} Faculty, {stats.totalStudents} Students
                </p>
              </div>
              <div className="text-right">
                <p className="text-sm text-gray-500">Total Users</p>
                <p className="text-sm font-medium text-blue-600">{stats.totalFaculty + stats.totalStudents}</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;