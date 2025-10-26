import React, { useState, useEffect } from 'react';
import { facultyAPI } from '../../services/api';
import toast from 'react-hot-toast';
import { BookOpen, Plus, Trash2, Save } from 'lucide-react';

const UploadSyllabus = () => {
  const [subjects, setSubjects] = useState([]);
  const [selectedSubject, setSelectedSubject] = useState('');
  const [topics, setTopics] = useState([
    { topic: '', description: '', totalHours: 0 }
  ]);
  const [loading, setLoading] = useState(false);
  const [subjectsLoading, setSubjectsLoading] = useState(true);

  useEffect(() => {
    fetchSubjects();
  }, []);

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

  const addTopic = () => {
    setTopics([...topics, { topic: '', description: '', totalHours: 0 }]);
  };

  const removeTopic = (index) => {
    if (topics.length > 1) {
      setTopics(topics.filter((_, i) => i !== index));
    }
  };

  const updateTopic = (index, field, value) => {
    const updatedTopics = topics.map((topic, i) => 
      i === index ? { ...topic, [field]: value } : topic
    );
    setTopics(updatedTopics);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!selectedSubject) {
      toast.error('Please select a subject');
      return;
    }

    const validTopics = topics.filter(topic => 
      topic.topic.trim() && topic.totalHours > 0
    );

    if (validTopics.length === 0) {
      toast.error('Please add at least one valid topic');
      return;
    }

    setLoading(true);

    try {
      await facultyAPI.uploadSyllabus({
        subjectId: selectedSubject,
        topics: validTopics
      });
      
      toast.success('Syllabus uploaded successfully!');
      setTopics([{ topic: '', description: '', totalHours: 0 }]);
      setSelectedSubject('');
    } catch (error) {
      console.error('Error uploading syllabus:', error);
      toast.error('Failed to upload syllabus');
    } finally {
      setLoading(false);
    }
  };

  const getTotalHours = () => {
    return topics.reduce((sum, topic) => sum + (parseFloat(topic.totalHours) || 0), 0);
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
        <h1 className="text-2xl font-bold text-gray-900">Upload Syllabus</h1>
        <p className="mt-1 text-sm text-gray-600">
          Add topics and chapters for your subjects
        </p>
      </div>

      <div className="bg-white shadow rounded-lg">
        <div className="px-4 py-5 sm:p-6">
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Subject Selection */}
            <div>
              <label htmlFor="subject" className="block text-sm font-medium text-gray-700">
                Select Subject
              </label>
              <select
                id="subject"
                value={selectedSubject}
                onChange={(e) => setSelectedSubject(e.target.value)}
                className="mt-1 block w-full py-2 px-3 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-primary-500 focus:border-primary-500 sm:text-sm"
                required
              >
                <option value="">Choose a subject</option>
                {subjects.map((subject) => (
                  <option key={subject._id} value={subject._id}>
                    {subject.name} ({subject.code})
                  </option>
                ))}
              </select>
            </div>

            {/* Topics Section */}
            <div>
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-medium text-gray-900">Syllabus Topics</h3>
                <button
                  type="button"
                  onClick={addTopic}
                  className="inline-flex items-center px-3 py-2 border border-transparent text-sm leading-4 font-medium rounded-md text-white bg-primary-600 hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500"
                >
                  <Plus className="h-4 w-4 mr-1" />
                  Add Topic
                </button>
              </div>

              <div className="space-y-4">
                {topics.map((topic, index) => (
                  <div key={index} className="border border-gray-200 rounded-lg p-4">
                    <div className="flex items-center justify-between mb-3">
                      <h4 className="text-sm font-medium text-gray-900">
                        Topic {index + 1}
                      </h4>
                      {topics.length > 1 && (
                        <button
                          type="button"
                          onClick={() => removeTopic(index)}
                          className="text-red-600 hover:text-red-800"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      )}
                    </div>

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <div>
                        <label className="block text-sm font-medium text-gray-700">
                          Topic Name *
                        </label>
                        <input
                          type="text"
                          value={topic.topic}
                          onChange={(e) => updateTopic(index, 'topic', e.target.value)}
                          className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-primary-500 focus:border-primary-500 sm:text-sm"
                          placeholder="Enter topic name"
                          required
                        />
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700">
                          Total Hours *
                        </label>
                        <input
                          type="number"
                          min="0"
                          step="0.5"
                          value={topic.totalHours}
                          onChange={(e) => updateTopic(index, 'totalHours', parseFloat(e.target.value) || 0)}
                          className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-primary-500 focus:border-primary-500 sm:text-sm"
                          placeholder="0"
                          required
                        />
                      </div>
                    </div>

                    <div className="mt-4">
                      <label className="block text-sm font-medium text-gray-700">
                        Description
                      </label>
                      <textarea
                        value={topic.description}
                        onChange={(e) => updateTopic(index, 'description', e.target.value)}
                        rows={2}
                        className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-primary-500 focus:border-primary-500 sm:text-sm"
                        placeholder="Optional description of the topic"
                      />
                    </div>
                  </div>
                ))}
              </div>

              {/* Summary */}
              <div className="mt-4 p-4 bg-gray-50 rounded-lg">
                <div className="flex justify-between items-center">
                  <span className="text-sm font-medium text-gray-700">
                    Total Topics: {topics.filter(t => t.topic.trim()).length}
                  </span>
                  <span className="text-sm font-medium text-gray-700">
                    Total Hours: {getTotalHours()}
                  </span>
                </div>
              </div>
            </div>

            {/* Submit Button */}
            <div className="flex justify-end">
              <button
                type="submit"
                disabled={loading || !selectedSubject}
                className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-primary-600 hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? (
                  <>
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                    Uploading...
                  </>
                ) : (
                  <>
                    <Save className="h-4 w-4 mr-2" />
                    Upload Syllabus
                  </>
                )}
              </button>
            </div>
          </form>
        </div>
      </div>

      {/* Instructions */}
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
        <div className="flex">
          <BookOpen className="h-5 w-5 text-blue-600 mt-0.5 mr-3" />
          <div>
            <h3 className="text-sm font-medium text-blue-900">Instructions</h3>
            <div className="mt-2 text-sm text-blue-700">
              <ul className="list-disc list-inside space-y-1">
                <li>Select the subject you want to upload syllabus for</li>
                <li>Add all topics/chapters with their estimated hours</li>
                <li>You can add descriptions to provide more context</li>
                <li>Students will be notified when you upload the syllabus</li>
                <li>You can update the syllabus later if needed</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default UploadSyllabus;