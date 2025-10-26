import React, { useState, useEffect } from 'react';
import { facultyAPI } from '../../services/api';
import ProgressBar from '../common/ProgressBar';
import { BarChart3, BookOpen, Clock, TrendingUp, Calendar, Filter } from 'lucide-react';
import toast from 'react-hot-toast';

const ProgressAnalytics = () => {
  const [subjects, setSubjects] = useState([]);
  const [analytics, setAnalytics] = useState({
    overallProgress: 0,
    subjectProgress: [],
    recentUpdates: []
  });
  const [filters, setFilters] = useState({
    subject: '',
    dateRange: '30'
  });
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    fetchData();
  }, []);

  useEffect(() => {
    if (subjects.length > 0) {
      fetchAnalytics();
    }
  }, [filters, subjects]);

  const fetchData = async () => {
    try {
      const [subjectsRes, dashboardRes] = await Promise.all([
        facultyAPI.getSubjects(),
        facultyAPI.getDashboard()
      ]);
      
      setSubjects(subjectsRes.data.subjects);
      setAnalytics({
        overallProgress: dashboardRes.data.stats.overallProgress,
        subjectProgress: dashboardRes.data.stats.subjectProgress,
        recentUpdates: []
      });
    } catch (error) {
      toast.error('Failed to fetch analytics data');
    } finally {
      setLoading(false);
    }
  };

  const fetchAnalytics = async (showRefreshLoader = false) => {
    try {
      if (showRefreshLoader) setRefreshing(true);
      
      const response = await facultyAPI.getDashboard();
      setAnalytics(prev => ({
        ...prev,
        overallProgress: response.data.stats.overallProgress,
        subjectProgress: response.data.stats.subjectProgress
      }));
      
      if (showRefreshLoader) {
        toast.success('Analytics data refreshed successfully');
      }
    } catch (error) {
      console.error('Error fetching analytics:', error);
      if (showRefreshLoader) {
        toast.error('Failed to refresh analytics data');
      }
    } finally {
      if (showRefreshLoader) setRefreshing(false);
    }
  };

  const getProgressColor = (percentage) => {
    if (percentage >= 80) return 'bg-green-500';
    if (percentage >= 60) return 'bg-yellow-500';
    if (percentage >= 40) return 'bg-orange-500';
    return 'bg-red-500';
  };

  const getStatusBadge = (percentage) => {
    if (percentage >= 80) return { text: 'On Track', color: 'bg-green-100 text-green-800' };
    if (percentage >= 60) return { text: 'Good Progress', color: 'bg-yellow-100 text-yellow-800' };
    if (percentage >= 40) return { text: 'Needs Attention', color: 'bg-orange-100 text-orange-800' };
    return { text: 'Behind Schedule', color: 'bg-red-100 text-red-800' };
  };

  const filteredSubjects = filters.subject 
    ? analytics.subjectProgress.filter(s => s.subject === filters.subject)
    : analytics.subjectProgress;

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Progress Analytics</h1>
          <p className="mt-1 text-sm text-gray-600">
            Track and analyze your syllabus completion progress
          </p>
        </div>
        <button
          onClick={() => fetchAnalytics(true)}
          disabled={refreshing}
          className="inline-flex items-center px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {refreshing ? (
            <>
              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-gray-600 mr-2"></div>
              Refreshing...
            </>
          ) : (
            <>
              <TrendingUp className="h-4 w-4 mr-2" />
              Refresh Data
            </>
          )}
        </button>
      </div>

      {/* Filters */}
      <div className="bg-white shadow rounded-lg">
        <div className="px-4 py-5 sm:p-6">
          <div className="flex items-center space-x-4">
            <Filter className="h-5 w-5 text-gray-400" />
            <div className="flex-1 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-sm font-medium text-gray-700">Subject</label>
                <select
                  value={filters.subject}
                  onChange={(e) => setFilters({ ...filters, subject: e.target.value })}
                  className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-primary-500 focus:border-primary-500 sm:text-sm"
                >
                  <option value="">All Subjects</option>
                  {subjects.map((subject) => (
                    <option key={subject._id} value={subject.name}>
                      {subject.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Date Range</label>
                <select
                  value={filters.dateRange}
                  onChange={(e) => setFilters({ ...filters, dateRange: e.target.value })}
                  className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-primary-500 focus:border-primary-500 sm:text-sm"
                >
                  <option value="7">Last 7 days</option>
                  <option value="30">Last 30 days</option>
                  <option value="90">Last 3 months</option>
                  <option value="365">Last year</option>
                </select>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Overall Progress */}
      <div className="bg-white shadow rounded-lg">
        <div className="px-4 py-5 sm:p-6">
          <h3 className="text-lg font-medium text-gray-900 mb-4 flex items-center">
            <BarChart3 className="h-5 w-5 mr-2" />
            Overall Progress
          </h3>
          <div className="flex items-center justify-center">
            <div className="relative w-32 h-32">
              <svg className="w-32 h-32 transform -rotate-90" viewBox="0 0 36 36">
                <path
                  className="text-gray-200"
                  stroke="currentColor"
                  strokeWidth="3"
                  fill="transparent"
                  d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                />
                <path
                  className={getProgressColor(analytics.overallProgress)}
                  stroke="currentColor"
                  strokeWidth="3"
                  strokeDasharray={`${analytics.overallProgress}, 100`}
                  strokeLinecap="round"
                  fill="transparent"
                  d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                />
              </svg>
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="text-center">
                  <div className="text-2xl font-bold text-gray-900">{analytics.overallProgress}%</div>
                  <div className="text-xs text-gray-500">Complete</div>
                </div>
              </div>
            </div>
          </div>
          <div className="mt-4 text-center">
            <span className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${getStatusBadge(analytics.overallProgress).color}`}>
              {getStatusBadge(analytics.overallProgress).text}
            </span>
          </div>
        </div>
      </div>

      {/* Subject-wise Progress */}
      <div className="bg-white shadow rounded-lg">
        <div className="px-4 py-5 sm:p-6">
          <h3 className="text-lg font-medium text-gray-900 mb-4 flex items-center">
            <BookOpen className="h-5 w-5 mr-2" />
            Subject-wise Progress
          </h3>
          
          {filteredSubjects.length === 0 ? (
            <div className="text-center py-8">
              <BookOpen className="mx-auto h-12 w-12 text-gray-400" />
              <h3 className="mt-2 text-sm font-medium text-gray-900">No data available</h3>
              <p className="mt-1 text-sm text-gray-500">
                Upload syllabus and start updating progress to see analytics.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {filteredSubjects.map((subject, index) => (
                <div key={index} className="border border-gray-200 rounded-lg p-4">
                  <div className="flex items-center justify-between mb-3">
                    <div>
                      <h4 className="text-sm font-medium text-gray-900">{subject.subject}</h4>
                      <p className="text-sm text-gray-500">
                        {subject.completed} of {subject.total} topics completed
                      </p>
                    </div>
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusBadge(subject.percentage).color}`}>
                      {subject.percentage}%
                    </span>
                  </div>
                  
                  <ProgressBar percentage={subject.percentage} showLabel={false} />
                  
                  <div className="mt-3 grid grid-cols-3 gap-4 text-sm">
                    <div className="text-center">
                      <div className="font-medium text-gray-900">{subject.completed}</div>
                      <div className="text-gray-500">Completed</div>
                    </div>
                    <div className="text-center">
                      <div className="font-medium text-gray-900">{subject.total - subject.completed}</div>
                      <div className="text-gray-500">Remaining</div>
                    </div>
                    <div className="text-center">
                      <div className="font-medium text-gray-900">{subject.total}</div>
                      <div className="text-gray-500">Total Topics</div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
        <div className="bg-white overflow-hidden shadow rounded-lg">
          <div className="p-5">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <BookOpen className="h-8 w-8 text-blue-600" />
              </div>
              <div className="ml-5 w-0 flex-1">
                <dl>
                  <dt className="text-sm font-medium text-gray-500 truncate">
                    Total Subjects
                  </dt>
                  <dd className="text-lg font-medium text-gray-900">
                    {subjects.length}
                  </dd>
                </dl>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white overflow-hidden shadow rounded-lg">
          <div className="p-5">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <Clock className="h-8 w-8 text-green-600" />
              </div>
              <div className="ml-5 w-0 flex-1">
                <dl>
                  <dt className="text-sm font-medium text-gray-500 truncate">
                    Avg. Progress
                  </dt>
                  <dd className="text-lg font-medium text-gray-900">
                    {analytics.overallProgress}%
                  </dd>
                </dl>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white overflow-hidden shadow rounded-lg">
          <div className="p-5">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <Calendar className="h-8 w-8 text-purple-600" />
              </div>
              <div className="ml-5 w-0 flex-1">
                <dl>
                  <dt className="text-sm font-medium text-gray-500 truncate">
                    Last Updated
                  </dt>
                  <dd className="text-lg font-medium text-gray-900">
                    Today
                  </dd>
                </dl>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Tips */}
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
        <div className="flex">
          <TrendingUp className="h-5 w-5 text-blue-600 mt-0.5 mr-3" />
          <div>
            <h3 className="text-sm font-medium text-blue-900">Analytics Tips</h3>
            <div className="mt-2 text-sm text-blue-700">
              <ul className="list-disc list-inside space-y-1">
                <li>Aim for consistent progress across all subjects</li>
                <li>Update topic progress regularly for accurate analytics</li>
                <li>Use filters to focus on specific subjects or time periods</li>
                <li>Green indicates good progress, red indicates areas needing attention</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProgressAnalytics;