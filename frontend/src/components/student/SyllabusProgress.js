import React, { useState, useEffect } from 'react';
import { studentAPI } from '../../services/api';
import ProgressBar from '../common/ProgressBar';
import toast from 'react-hot-toast';
import { BookOpen, CheckCircle, Clock, AlertCircle } from 'lucide-react';

const SyllabusProgress = () => {
  const [subjects, setSubjects] = useState([]);
  const [selectedSubject, setSelectedSubject] = useState('');
  const [progress, setProgress] = useState(null);
  const [allTopics, setAllTopics] = useState([]);
  const [loading, setLoading] = useState(false);
  const [subjectsLoading, setSubjectsLoading] = useState(true);

  useEffect(() => {
    fetchSubjects();
  }, []);

  useEffect(() => {
    if (selectedSubject) {
      fetchSubjectProgress();
    }
  }, [selectedSubject]);

  const fetchSubjects = async () => {
    try {
      const response = await studentAPI.getSubjects();
      setSubjects(response.data.subjects);
      if (response.data.subjects.length > 0) {
        setSelectedSubject(response.data.subjects[0]._id);
      }
    } catch (error) {
      console.error('Error fetching subjects:', error);
      toast.error('Failed to load subjects');
    } finally {
      setSubjectsLoading(false);
    }
  };

  const fetchSubjectProgress = async () => {
    setLoading(true);
    try {
      const response = await studentAPI.getSubjectProgress(selectedSubject);
      setProgress(response.data.progress);
      setAllTopics(response.data.allTopics);
    } catch (error) {
      console.error('Error fetching progress:', error);
      toast.error('Failed to load progress data');
    } finally {
      setLoading(false);
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'completed':
        return <CheckCircle className="h-5 w-5 text-green-500" />;
      case 'in-progress':
        return <Clock className="h-5 w-5 text-yellow-500" />;
      default:
        return <AlertCircle className="h-5 w-5 text-gray-400" />;
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'completed':
        return 'text-green-600 bg-green-100 border-green-200';
      case 'in-progress':
        return 'text-yellow-600 bg-yellow-100 border-yellow-200';
      default:
        return 'text-gray-600 bg-gray-100 border-gray-200';
    }
  };

  if (subjectsLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  const selectedSubjectData = subjects.find(s => s._id === selectedSubject);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Syllabus Progress</h1>
        <p className="mt-1 text-sm text-gray-600">
          Track your progress across all subjects and topics
        </p>
      </div>

      {/* Subject Selection */}
      <div className="bg-white shadow rounded-lg">
        <div className="px-4 py-5 sm:p-6">
          <div>
            <label htmlFor="subject" className="block text-sm font-medium text-gray-700">
              Select Subject
            </label>
            <select
              id="subject"
              value={selectedSubject}
              onChange={(e) => setSelectedSubject(e.target.value)}
              className="mt-1 block w-full py-2 px-3 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-primary-500 focus:border-primary-500 sm:text-sm"
            >
              {subjects.map((subject) => (
                <option key={subject._id} value={subject._id}>
                  {subject.name} ({subject.code})
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Progress Overview */}
      {selectedSubject && progress && (
        <div className="bg-white shadow rounded-lg">
          <div className="px-4 py-5 sm:p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-medium text-gray-900">
                {selectedSubjectData?.name} Progress
              </h3>
              <span className="text-sm text-gray-500">
                {selectedSubjectData?.facultyId?.name}
              </span>
            </div>

            <ProgressBar 
              percentage={progress.completionPercentage || 0} 
              size="lg" 
            />

            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div className="text-center">
                <div className="text-2xl font-bold text-green-600">
                  {progress.completedTopics?.length || 0}
                </div>
                <div className="text-sm text-gray-500">Completed Topics</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-yellow-600">
                  {progress.pendingTopics?.length || 0}
                </div>
                <div className="text-sm text-gray-500">Pending Topics</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-blue-600">
                  {allTopics.length}
                </div>
                <div className="text-sm text-gray-500">Total Topics</div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Topics List */}
      {selectedSubject && (
        <div className="bg-white shadow rounded-lg">
          <div className="px-4 py-5 sm:p-6">
            <h3 className="text-lg font-medium text-gray-900 mb-4">
              Topic-wise Progress
            </h3>

            {loading ? (
              <div className="flex items-center justify-center py-8">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div>
              </div>
            ) : allTopics.length === 0 ? (
              <div className="text-center py-8">
                <BookOpen className="mx-auto h-12 w-12 text-gray-400" />
                <h3 className="mt-2 text-sm font-medium text-gray-900">No syllabus available</h3>
                <p className="mt-1 text-sm text-gray-500">
                  The faculty hasn't uploaded the syllabus for this subject yet.
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {allTopics.map((topic, index) => {
                  const topicProgress = (topic.coveredHours / topic.totalHours) * 100;
                  
                  return (
                    <div 
                      key={topic._id} 
                      className={`border rounded-lg p-4 ${getStatusColor(topic.status)}`}
                    >
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <div className="flex items-center">
                            {getStatusIcon(topic.status)}
                            <div className="ml-3">
                              <h4 className="text-sm font-medium text-gray-900">
                                {index + 1}. {topic.topic}
                              </h4>
                              {topic.description && (
                                <p className="text-sm text-gray-600 mt-1">
                                  {topic.description}
                                </p>
                              )}
                            </div>
                          </div>
                          
                          <div className="mt-3 ml-8">
                            <div className="flex items-center justify-between text-sm text-gray-600 mb-1">
                              <span>Progress</span>
                              <span>{topic.coveredHours}/{topic.totalHours} hours</span>
                            </div>
                            <ProgressBar 
                              percentage={topicProgress} 
                              showLabel={false}
                              size="sm"
                            />
                          </div>
                        </div>

                        <div className="ml-4 text-right">
                          <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium capitalize ${
                            topic.status === 'completed' ? 'bg-green-100 text-green-800' :
                            topic.status === 'in-progress' ? 'bg-yellow-100 text-yellow-800' :
                            'bg-gray-100 text-gray-800'
                          }`}>
                            {topic.status.replace('-', ' ')}
                          </span>
                          <div className="text-xs text-gray-500 mt-1">
                            {Math.round(topicProgress)}% done
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Study Tips */}
      {progress && (
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
          <div className="flex">
            <BookOpen className="h-5 w-5 text-blue-600 mt-0.5 mr-3" />
            <div>
              <h3 className="text-sm font-medium text-blue-900">Study Recommendations</h3>
              <div className="mt-2 text-sm text-blue-700">
                {progress.completionPercentage < 30 ? (
                  <p>You're behind schedule. Focus on completing pending topics and consider seeking help from faculty or classmates.</p>
                ) : progress.completionPercentage < 70 ? (
                  <p>Good progress! Keep up the consistent study routine. Review completed topics regularly to retain knowledge.</p>
                ) : (
                  <p>Excellent progress! You're well ahead. Use this time to dive deeper into topics or help classmates catch up.</p>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default SyllabusProgress;