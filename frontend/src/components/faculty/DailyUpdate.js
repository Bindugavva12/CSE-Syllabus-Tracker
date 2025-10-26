import React, { useState, useEffect } from 'react';
import { facultyAPI } from '../../services/api';
import ProgressBar from '../common/ProgressBar';
import toast from 'react-hot-toast';
import { BookOpen, CheckCircle, Save } from 'lucide-react';

const DailyUpdate = () => {
  const [subjects, setSubjects] = useState([]);
  const [selectedSubject, setSelectedSubject] = useState('');
  const [topics, setTopics] = useState([]);
  const [updates, setUpdates] = useState({});
  const [loading, setLoading] = useState(false);
  const [subjectsLoading, setSubjectsLoading] = useState(true);

  useEffect(() => {
    fetchSubjects();
    // Check if there's a pre-selected subject from navigation
    const preSelectedSubject = localStorage.getItem('selectedSubjectId');
    if (preSelectedSubject) {
      setSelectedSubject(preSelectedSubject);
      localStorage.removeItem('selectedSubjectId');
    }
  }, []);

  useEffect(() => {
    if (selectedSubject) {
      fetchTopics();
    }
  }, [selectedSubject]);

  const fetchSubjects = async () => {
    try {
      const response = await facultyAPI.getSubjects();
      setSubjects(response.data.subjects);
    } catch (error) {
      console.error('Error fetching subjects:', error);
      toast.error('Failed to load subjects');
    } finally {
      setSubjectsLoading(false);
    }
  };

  const fetchTopics = async () => {
    if (!selectedSubject) return;
    
    try {
      const response = await facultyAPI.getSubjectTopics(selectedSubject);
      setTopics(response.data.topics);
      
      // Initialize updates state
      const initialUpdates = {};
      response.data.topics.forEach(topic => {
        initialUpdates[topic._id] = {
          coveredHours: topic.coveredHours || 0,
          status: topic.status || 'pending'
        };
      });
      setUpdates(initialUpdates);
    } catch (error) {
      console.error('Error fetching topics:', error);
      toast.error('Failed to load topics');
    }
  };

  const handleUpdateChange = (topicId, field, value) => {
    setUpdates(prev => ({
      ...prev,
      [topicId]: {
        ...prev[topicId],
        [field]: value
      }
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const updatePromises = Object.entries(updates).map(([topicId, update]) => {
        const topic = topics.find(t => t._id === topicId);
        if (topic && (update.coveredHours !== topic.coveredHours || update.status !== topic.status)) {
          return facultyAPI.updateTopicProgress({
            topicId,
            coveredHours: update.coveredHours,
            status: update.status
          });
        }
        return null;
      }).filter(Boolean);

      await Promise.all(updatePromises);
      
      toast.success('Progress updated successfully!');
      fetchTopics(); // Refresh data
    } catch (error) {
      console.error('Error updating progress:', error);
      toast.error('Failed to update progress');
    } finally {
      setLoading(false);
    }
  };

  const getProgressPercentage = (topic) => {
    const update = updates[topic._id];
    if (!update) return 0;
    return Math.min((update.coveredHours / topic.totalHours) * 100, 100);
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'completed': return 'text-green-600 bg-green-100';
      case 'in-progress': return 'text-yellow-600 bg-yellow-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  if (subjectsLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Daily Update</h1>
        <p className="mt-1 text-sm text-gray-600">
          Update the progress of topics covered in your classes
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
              <option value="">Choose a subject</option>
              {subjects.map((subject) => (
                <option key={subject._id} value={subject._id}>
                  {subject.name} ({subject.code})
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Topics Progress */}
      {selectedSubject && (
        <div className="bg-white shadow rounded-lg">
          <div className="px-4 py-5 sm:p-6">
            <h3 className="text-lg font-medium text-gray-900 mb-4">
              Update Topic Progress
            </h3>

            {topics.length === 0 ? (
              <div className="text-center py-8">
                <BookOpen className="mx-auto h-12 w-12 text-gray-400" />
                <h3 className="mt-2 text-sm font-medium text-gray-900">No syllabus uploaded</h3>
                <p className="mt-1 text-sm text-gray-500">
                  Please upload the syllabus first to start tracking progress.
                </p>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="space-y-4">
                  {topics.map((topic) => (
                    <div key={topic._id} className="border border-gray-200 rounded-lg p-4">
                      <div className="flex items-center justify-between mb-3">
                        <div>
                          <h4 className="text-sm font-medium text-gray-900">{topic.topic}</h4>
                          {topic.description && (
                            <p className="text-sm text-gray-500 mt-1">{topic.description}</p>
                          )}
                        </div>
                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(updates[topic._id]?.status || topic.status)}`}>
                          {updates[topic._id]?.status || topic.status}
                        </span>
                      </div>

                      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                        <div>
                          <label className="block text-sm font-medium text-gray-700">
                            Covered Hours
                          </label>
                          <input
                            type="number"
                            min="0"
                            max={topic.totalHours}
                            step="0.5"
                            value={updates[topic._id]?.coveredHours || 0}
                            onChange={(e) => handleUpdateChange(topic._id, 'coveredHours', parseFloat(e.target.value) || 0)}
                            className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-primary-500 focus:border-primary-500 sm:text-sm"
                          />
                          <p className="text-xs text-gray-500 mt-1">
                            Total: {topic.totalHours} hours
                          </p>
                        </div>

                        <div>
                          <label className="block text-sm font-medium text-gray-700">
                            Status
                          </label>
                          <select
                            value={updates[topic._id]?.status || topic.status}
                            onChange={(e) => handleUpdateChange(topic._id, 'status', e.target.value)}
                            className="mt-1 block w-full py-2 px-3 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-primary-500 focus:border-primary-500 sm:text-sm"
                          >
                            <option value="pending">Pending</option>
                            <option value="in-progress">In Progress</option>
                            <option value="completed">Completed</option>
                          </select>
                        </div>

                        <div>
                          <label className="block text-sm font-medium text-gray-700">
                            Progress
                          </label>
                          <div className="mt-2">
                            <ProgressBar 
                              percentage={getProgressPercentage(topic)} 
                              showLabel={false}
                              size="sm"
                            />
                            <p className="text-xs text-gray-500 mt-1">
                              {Math.round(getProgressPercentage(topic))}% completed
                            </p>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="flex justify-end">
                  <button
                    type="submit"
                    disabled={loading}
                    className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-primary-600 hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {loading ? (
                      <>
                        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                        Updating...
                      </>
                    ) : (
                      <>
                        <Save className="h-4 w-4 mr-2" />
                        Update Progress
                      </>
                    )}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}

      {/* Instructions */}
      <div className="bg-green-50 border border-green-200 rounded-lg p-4">
        <div className="flex">
          <CheckCircle className="h-5 w-5 text-green-600 mt-0.5 mr-3" />
          <div>
            <h3 className="text-sm font-medium text-green-900">Daily Update Tips</h3>
            <div className="mt-2 text-sm text-green-700">
              <ul className="list-disc list-inside space-y-1">
                <li>Update covered hours after each class session</li>
                <li>Mark topics as "In Progress" when you start teaching them</li>
                <li>Mark as "Completed" when the topic is fully covered</li>
                <li>Students will see real-time updates of their syllabus progress</li>
                <li>Regular updates help students prepare better for exams</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DailyUpdate;