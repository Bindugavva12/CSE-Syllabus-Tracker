import React, { useState, useEffect } from 'react';
import { adminAPI } from '../../services/api';
import { Download, FileText, BarChart3, PieChart, TrendingUp } from 'lucide-react';
import toast from 'react-hot-toast';

const Reports = () => {
  const [reportData, setReportData] = useState({
    syllabusProgress: [],
    facultyPerformance: [],
    subjectStats: [],
    yearWiseProgress: []
  });
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    year: '',
    semester: '',
    faculty: '',
    reportType: 'syllabus-progress'
  });
  const [years, setYears] = useState([]);
  const [semesters, setSemesters] = useState([]);
  const [faculty, setFaculty] = useState([]);

  useEffect(() => {
    fetchInitialData();
  }, []);

  useEffect(() => {
    if (filters.reportType) {
      generateReport();
    }
  }, [filters]);

  const fetchInitialData = async () => {
    try {
      const [yearsRes, semestersRes, facultyRes] = await Promise.all([
        adminAPI.getYears(),
        adminAPI.getSemesters(),
        adminAPI.getFaculty()
      ]);
      setYears(yearsRes.data.years);
      setSemesters(semestersRes.data.semesters);
      setFaculty(facultyRes.data.faculty);
    } catch (error) {
      toast.error('Failed to fetch initial data');
    } finally {
      setLoading(false);
    }
  };

  const generateReport = async () => {
    try {
      setLoading(true);
      const response = await adminAPI.generateReport(filters);
      const data = response.data.data || response.data;
      
      // Ensure data structure is correct
      setReportData({
        syllabusProgress: data.syllabusProgress || [],
        facultyPerformance: data.facultyPerformance || [],
        subjectStats: data.subjectStats || data.syllabusProgress || [],
        yearWiseProgress: data.yearWiseProgress || []
      });
      
      if (!data.syllabusProgress || data.syllabusProgress.length === 0) {
        toast.info('No report data available for the selected filters');
      }
    } catch (error) {
      console.error('Generate report error:', error);
      toast.error(error.response?.data?.message || 'Failed to generate report');
      
      // Set empty data on error
      setReportData({
        syllabusProgress: [],
        facultyPerformance: [],
        subjectStats: [],
        yearWiseProgress: []
      });
    } finally {
      setLoading(false);
    }
  };

  const downloadReport = async (format) => {
    try {
      const response = await adminAPI.downloadReport({ ...filters, format });
      
      if (!response.data) {
        throw new Error('No data received');
      }
      
      const blob = new Blob([response.data], { 
        type: format === 'pdf' ? 'application/pdf' : 'text/csv' 
      });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `syllabus-report-${Date.now()}.${format}`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
      toast.success(`Report downloaded as ${format.toUpperCase()}`);
    } catch (error) {
      console.error('Download report error:', error);
      toast.error(error.response?.data?.message || 'Failed to download report');
    }
  };

  const getProgressColor = (percentage) => {
    if (percentage >= 80) return 'text-green-600 bg-green-100';
    if (percentage >= 60) return 'text-yellow-600 bg-yellow-100';
    return 'text-red-600 bg-red-100';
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
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Reports & Analytics</h1>
          <p className="mt-1 text-sm text-gray-600">Generate and download syllabus progress reports</p>
        </div>
        <div className="flex space-x-2">
          <button
            onClick={() => downloadReport('pdf')}
            className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-red-600 hover:bg-red-700"
          >
            <Download className="h-4 w-4 mr-2" />
            PDF
          </button>
          <button
            onClick={() => downloadReport('csv')}
            className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-green-600 hover:bg-green-700"
          >
            <Download className="h-4 w-4 mr-2" />
            CSV
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white p-6 rounded-lg shadow">
        <h3 className="text-lg font-medium text-gray-900 mb-4">Report Filters</h3>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-4">
          <div>
            <label className="block text-sm font-medium text-gray-700">Report Type</label>
            <select
              value={filters.reportType}
              onChange={(e) => setFilters({ ...filters, reportType: e.target.value })}
              className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2"
            >
              <option value="syllabus-progress">Syllabus Progress</option>
              <option value="faculty-performance">Faculty Performance</option>
              <option value="subject-stats">Subject Statistics</option>
              <option value="year-wise">Year-wise Progress</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">Year</label>
            <select
              value={filters.year}
              onChange={(e) => setFilters({ ...filters, year: e.target.value })}
              className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2"
            >
              <option value="">All Years</option>
              {years.map((year) => (
                <option key={year._id} value={year._id}>{year.name}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">Semester</label>
            <select
              value={filters.semester}
              onChange={(e) => setFilters({ ...filters, semester: e.target.value })}
              className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2"
            >
              <option value="">All Semesters</option>
              {semesters.map((semester) => (
                <option key={semester._id} value={semester._id}>{semester.name}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">Faculty</label>
            <select
              value={filters.faculty}
              onChange={(e) => setFilters({ ...filters, faculty: e.target.value })}
              className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2"
            >
              <option value="">All Faculty</option>
              {faculty.map((f) => (
                <option key={f._id} value={f._id}>{f.name}</option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Report Content */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Summary Cards */}
        <div className="bg-white p-6 rounded-lg shadow">
          <h3 className="text-lg font-medium text-gray-900 mb-4 flex items-center">
            <BarChart3 className="h-5 w-5 mr-2" />
            Summary Statistics
          </h3>
          <div className="grid grid-cols-2 gap-4">
            <div className="text-center p-4 bg-blue-50 rounded-lg">
              <p className="text-2xl font-bold text-blue-600">
                {reportData.syllabusProgress && reportData.syllabusProgress.length > 0 
                  ? Math.round(reportData.syllabusProgress.reduce((sum, item) => sum + item.progressPercentage, 0) / reportData.syllabusProgress.length)
                  : 0}%
              </p>
              <p className="text-sm text-gray-600">Overall Progress</p>
            </div>
            <div className="text-center p-4 bg-green-50 rounded-lg">
              <p className="text-2xl font-bold text-green-600">
                {reportData.syllabusProgress ? reportData.syllabusProgress.length : 0}
              </p>
              <p className="text-sm text-gray-600">Active Subjects</p>
            </div>
            <div className="text-center p-4 bg-yellow-50 rounded-lg">
              <p className="text-2xl font-bold text-yellow-600">
                {reportData.facultyPerformance ? reportData.facultyPerformance.length : 0}
              </p>
              <p className="text-sm text-gray-600">Faculty Members</p>
            </div>
            <div className="text-center p-4 bg-purple-50 rounded-lg">
              <p className="text-2xl font-bold text-purple-600">
                {reportData.yearWiseProgress 
                  ? reportData.yearWiseProgress.reduce((sum, year) => sum + year.studentsCount, 0)
                  : 0}
              </p>
              <p className="text-sm text-gray-600">Total Students</p>
            </div>
          </div>
        </div>

        {/* Progress Chart Placeholder */}
        <div className="bg-white p-6 rounded-lg shadow">
          <h3 className="text-lg font-medium text-gray-900 mb-4 flex items-center">
            <PieChart className="h-5 w-5 mr-2" />
            Progress Distribution
          </h3>
          <div className="flex items-center justify-center h-48 bg-gray-50 rounded-lg">
            <div className="text-center">
              <TrendingUp className="h-12 w-12 text-gray-400 mx-auto mb-2" />
              <p className="text-gray-500">Chart visualization will be displayed here</p>
            </div>
          </div>
        </div>
      </div>

      {/* Detailed Report Table */}
      <div className="bg-white shadow overflow-hidden sm:rounded-md">
        <div className="px-4 py-5 sm:px-6">
          <h3 className="text-lg leading-6 font-medium text-gray-900 flex items-center">
            <FileText className="h-5 w-5 mr-2" />
            Detailed Report
          </h3>
        </div>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Subject
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Faculty
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Progress
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Topics
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Status
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {reportData.syllabusProgress && reportData.syllabusProgress.length > 0 ? (
                reportData.syllabusProgress.map((item, index) => {
                  const status = item.progressPercentage >= 80 ? 'On Track' : 
                                item.progressPercentage >= 60 ? 'Moderate' : 'Behind';
                  return (
                    <tr key={index}>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                        {item.subject} ({item.code})
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {item.faculty}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center">
                          <div className="w-16 bg-gray-200 rounded-full h-2 mr-2">
                            <div 
                              className="bg-blue-600 h-2 rounded-full" 
                              style={{ width: `${item.progressPercentage}%` }}
                            ></div>
                          </div>
                          <span className="text-sm text-gray-900">{item.progressPercentage}%</span>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {item.completedTopics}/{item.totalTopics}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getProgressColor(item.progressPercentage)}`}>
                          {status}
                        </span>
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan="5" className="px-6 py-4 text-center text-sm text-gray-500">
                    No report data available
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default Reports;