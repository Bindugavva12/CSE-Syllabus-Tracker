import React, { useState, useEffect } from 'react';
import { studentAPI } from '../../services/api';
import ProgressBar from '../common/ProgressBar';
import toast from 'react-hot-toast';
import { Target, Clock, BookOpen, AlertTriangle, CheckCircle } from 'lucide-react';

const ExamPreparation = () => {
  const [examData, setExamData] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchExamPreparation();
  }, []);

  const fetchExamPreparation = async () => {
    try {
      const response = await studentAPI.getExamPreparation();
      setExamData(response.data.examPreparation);
    } catch (error) {
      console.error('Error fetching exam preparation data:', error);
      toast.error('Failed to load exam preparation data');
    } finally {
      setLoading(false);
    }
  };

  const getPriorityLevel = (percentage) => {
    if (percentage >= 80) return 'low';
    if (percentage >= 60) return 'medium';
    return 'high';
  };

  const getPriorityColor = (priority) => {
    switch (priority) {
      case 'high': return 'border-red-200 bg-red-50';
      case 'medium': return 'border-yellow-200 bg-yellow-50';
      case 'low': return 'border-green-200 bg-green-50';
      default: return 'border-gray-200 bg-gray-50';
    }
  };

  const getPriorityIcon = (priority) => {
    switch (priority) {
      case 'high': return <AlertTriangle className="h-5 w-5 text-red-500" />;
      case 'medium': return <Clock className="h-5 w-5 text-yellow-500" />;
      case 'low': return <CheckCircle className="h-5 w-5 text-green-500" />;
      default: return <BookOpen className="h-5 w-5 text-gray-500" />;
    }
  };

  const getRecommendation = (subject) => {
    const priority = getPriorityLevel(subject.completionPercentage);
    
    if (priority === 'high') {
      return {
        title: 'High Priority - Immediate Action Required',
        message: `You need to cover ${subject.pendingTopics} topics urgently. Consider dedicating ${Math.ceil(subject.recommendedDailyHours)} hours daily.`,
        color: 'text-red-700'
      };
    } else if (priority === 'medium') {
      return {
        title: 'Medium Priority - Stay Consistent',
        message: `Maintain steady progress with ${subject.recommendedDailyHours} hours daily to complete remaining topics.`,
        color: 'text-yellow-700'
      };
    } else {
      return {
        title: 'Low Priority - Well Prepared',
        message: 'Great progress! Use remaining time for revision and practice questions.',
        color: 'text-green-700'
      };
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  const totalPendingHours = examData.reduce((sum, subject) => sum + subject.totalPendingHours, 0);
  const averageProgress = examData.length > 0 
    ? examData.reduce((sum, subject) => sum + subject.completionPercentage, 0) / examData.length 
    : 0;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Exam Preparation</h1>
        <p className="mt-1 text-sm text-gray-600">
          Get personalized study recommendations based on your syllabus progress
        </p>
      </div>

      {/* Overview Cards */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
        <div className="bg-white overflow-hidden shadow rounded-lg">
          <div className="p-5">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <Target className="h-6 w-6 text-blue-600" />
              </div>
              <div className="ml-5 w-0 flex-1">
                <dl>
                  <dt className="text-sm font-medium text-gray-500 truncate">Average Progress</dt>
                  <dd className="text-lg font-medium text-gray-900">{Math.round(averageProgress)}%</dd>
                </dl>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white overflow-hidden shadow rounded-lg">
          <div className="p-5">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <Clock className="h-6 w-6 text-yellow-600" />
              </div>
              <div className="ml-5 w-0 flex-1">
                <dl>
                  <dt className="text-sm font-medium text-gray-500 truncate">Total Pending Hours</dt>
                  <dd className="text-lg font-medium text-gray-900">{totalPendingHours}h</dd>
                </dl>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white overflow-hidden shadow rounded-lg">
          <div className="p-5">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <BookOpen className="h-6 w-6 text-purple-600" />
              </div>
              <div className="ml-5 w-0 flex-1">
                <dl>
                  <dt className="text-sm font-medium text-gray-500 truncate">Subjects</dt>
                  <dd className="text-lg font-medium text-gray-900">{examData.length}</dd>
                </dl>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white overflow-hidden shadow rounded-lg">
          <div className="p-5">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <AlertTriangle className="h-6 w-6 text-red-600" />
              </div>
              <div className="ml-5 w-0 flex-1">
                <dl>
                  <dt className="text-sm font-medium text-gray-500 truncate">Days to Exam</dt>
                  <dd className="text-lg font-medium text-gray-900">30</dd>
                </dl>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Subject-wise Preparation */}
      <div className="space-y-4">
        <h2 className="text-lg font-medium text-gray-900">Subject-wise Preparation Plan</h2>
        
        {examData.length === 0 ? (
          <div className="bg-white shadow rounded-lg">
            <div className="px-4 py-5 sm:p-6 text-center">
              <BookOpen className="mx-auto h-12 w-12 text-gray-400" />
              <h3 className="mt-2 text-sm font-medium text-gray-900">No subjects found</h3>
              <p className="mt-1 text-sm text-gray-500">
                Subjects will appear here once faculty uploads the syllabus.
              </p>
            </div>
          </div>
        ) : (
          examData
            .sort((a, b) => a.completionPercentage - b.completionPercentage)
            .map((subject) => {
              const priority = getPriorityLevel(subject.completionPercentage);
              const recommendation = getRecommendation(subject);
              
              return (
                <div 
                  key={subject.code} 
                  className={`border rounded-lg p-6 ${getPriorityColor(priority)}`}
                >
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-center">
                      {getPriorityIcon(priority)}
                      <div className="ml-3">
                        <h3 className="text-lg font-medium text-gray-900">
                          {subject.subject}
                        </h3>
                        <p className="text-sm text-gray-600">{subject.code}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-2xl font-bold text-gray-900">
                        {Math.round(subject.completionPercentage)}%
                      </div>
                      <div className="text-sm text-gray-500">Complete</div>
                    </div>
                  </div>

                  <div className="mb-4">
                    <ProgressBar 
                      percentage={subject.completionPercentage} 
                      showLabel={false}
                    />
                  </div>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-3 mb-4">
                    <div className="text-center">
                      <div className="text-lg font-semibold text-gray-900">
                        {subject.pendingTopics}
                      </div>
                      <div className="text-sm text-gray-500">Pending Topics</div>
                    </div>
                    <div className="text-center">
                      <div className="text-lg font-semibold text-gray-900">
                        {subject.totalPendingHours}h
                      </div>
                      <div className="text-sm text-gray-500">Pending Hours</div>
                    </div>
                    <div className="text-center">
                      <div className="text-lg font-semibold text-gray-900">
                        {subject.recommendedDailyHours}h
                      </div>
                      <div className="text-sm text-gray-500">Daily Target</div>
                    </div>
                  </div>

                  <div className={`p-4 rounded-lg border ${
                    priority === 'high' ? 'border-red-200 bg-red-50' :
                    priority === 'medium' ? 'border-yellow-200 bg-yellow-50' :
                    'border-green-200 bg-green-50'
                  }`}>
                    <h4 className={`font-medium ${recommendation.color}`}>
                      {recommendation.title}
                    </h4>
                    <p className={`text-sm mt-1 ${recommendation.color}`}>
                      {recommendation.message}
                    </p>
                  </div>
                </div>
              );
            })
        )}
      </div>

      {/* Study Tips */}
      <div className="bg-white shadow rounded-lg">
        <div className="px-4 py-5 sm:p-6">
          <h3 className="text-lg font-medium text-gray-900 mb-4">
            General Study Tips
          </h3>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="flex items-start">
              <CheckCircle className="h-5 w-5 text-green-500 mt-0.5 mr-3" />
              <div>
                <h4 className="text-sm font-medium text-gray-900">Prioritize High-Priority Subjects</h4>
                <p className="text-sm text-gray-600">Focus more time on subjects with lower completion percentages.</p>
              </div>
            </div>
            <div className="flex items-start">
              <Clock className="h-5 w-5 text-blue-500 mt-0.5 mr-3" />
              <div>
                <h4 className="text-sm font-medium text-gray-900">Create a Study Schedule</h4>
                <p className="text-sm text-gray-600">Allocate daily hours based on the recommended targets.</p>
              </div>
            </div>
            <div className="flex items-start">
              <Target className="h-5 w-5 text-purple-500 mt-0.5 mr-3" />
              <div>
                <h4 className="text-sm font-medium text-gray-900">Set Daily Goals</h4>
                <p className="text-sm text-gray-600">Break down topics into manageable daily targets.</p>
              </div>
            </div>
            <div className="flex items-start">
              <BookOpen className="h-5 w-5 text-indigo-500 mt-0.5 mr-3" />
              <div>
                <h4 className="text-sm font-medium text-gray-900">Regular Revision</h4>
                <p className="text-sm text-gray-600">Review completed topics regularly to retain knowledge.</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ExamPreparation;