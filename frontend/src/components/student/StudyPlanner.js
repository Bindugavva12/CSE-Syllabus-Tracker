import React, { useState, useEffect } from 'react';
import { studentAPI } from '../../services/api';
import { Calendar, Clock, Target, Plus, Check, X } from 'lucide-react';
import toast from 'react-hot-toast';

const StudyPlanner = () => {
  const [subjects, setSubjects] = useState([]);
  const [studyPlan, setStudyPlan] = useState({});
  const [loading, setLoading] = useState(true);
  const [showAddPlan, setShowAddPlan] = useState(false);
  const [newPlan, setNewPlan] = useState({
    subjectId: '',
    topic: '',
    plannedHours: '',
    targetDate: ''
  });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const response = await studentAPI.getSubjects();
      setSubjects(response.data.subjects);
      
      // Initialize study plan from localStorage or create empty
      const savedPlan = localStorage.getItem('studyPlan');
      if (savedPlan) {
        setStudyPlan(JSON.parse(savedPlan));
      }
    } catch (error) {
      toast.error('Failed to load subjects');
    } finally {
      setLoading(false);
    }
  };

  const savePlan = (plan) => {
    localStorage.setItem('studyPlan', JSON.stringify(plan));
    setStudyPlan(plan);
  };

  const addStudyPlan = () => {
    if (!newPlan.subjectId || !newPlan.topic || !newPlan.plannedHours) {
      toast.error('Please fill all required fields');
      return;
    }

    const planId = Date.now().toString();
    const updatedPlan = {
      ...studyPlan,
      [planId]: {
        ...newPlan,
        id: planId,
        completed: false,
        createdAt: new Date().toISOString()
      }
    };

    savePlan(updatedPlan);
    setNewPlan({ subjectId: '', topic: '', plannedHours: '', targetDate: '' });
    setShowAddPlan(false);
    toast.success('Study plan added successfully');
  };

  const togglePlanCompletion = (planId) => {
    const updatedPlan = {
      ...studyPlan,
      [planId]: {
        ...studyPlan[planId],
        completed: !studyPlan[planId].completed,
        completedAt: !studyPlan[planId].completed ? new Date().toISOString() : null
      }
    };
    savePlan(updatedPlan);
  };

  const deletePlan = (planId) => {
    const updatedPlan = { ...studyPlan };
    delete updatedPlan[planId];
    savePlan(updatedPlan);
    toast.success('Study plan deleted');
  };

  const getSubjectName = (subjectId) => {
    const subject = subjects.find(s => s._id === subjectId);
    return subject ? `${subject.name} (${subject.code})` : 'Unknown Subject';
  };

  const planArray = Object.values(studyPlan);
  const completedPlans = planArray.filter(plan => plan.completed);
  const pendingPlans = planArray.filter(plan => !plan.completed);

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
          <h1 className="text-2xl font-bold text-gray-900">Study Planner</h1>
          <p className="mt-1 text-sm text-gray-600">
            Create and manage your personal study schedule
          </p>
        </div>
        <button
          onClick={() => setShowAddPlan(true)}
          className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-primary-600 hover:bg-primary-700"
        >
          <Plus className="h-4 w-4 mr-2" />
          Add Study Plan
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
        <div className="bg-white overflow-hidden shadow rounded-lg">
          <div className="p-5">
            <div className="flex items-center">
              <Target className="h-6 w-6 text-blue-600" />
              <div className="ml-5">
                <p className="text-sm font-medium text-gray-500">Total Plans</p>
                <p className="text-lg font-medium text-gray-900">{planArray.length}</p>
              </div>
            </div>
          </div>
        </div>
        <div className="bg-white overflow-hidden shadow rounded-lg">
          <div className="p-5">
            <div className="flex items-center">
              <Check className="h-6 w-6 text-green-600" />
              <div className="ml-5">
                <p className="text-sm font-medium text-gray-500">Completed</p>
                <p className="text-lg font-medium text-gray-900">{completedPlans.length}</p>
              </div>
            </div>
          </div>
        </div>
        <div className="bg-white overflow-hidden shadow rounded-lg">
          <div className="p-5">
            <div className="flex items-center">
              <Clock className="h-6 w-6 text-yellow-600" />
              <div className="ml-5">
                <p className="text-sm font-medium text-gray-500">Pending</p>
                <p className="text-lg font-medium text-gray-900">{pendingPlans.length}</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Add Plan Modal */}
      {showAddPlan && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
          <div className="relative top-20 mx-auto p-5 border w-96 shadow-lg rounded-md bg-white">
            <h3 className="text-lg font-bold text-gray-900 mb-4">Add Study Plan</h3>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700">Subject</label>
                <select
                  value={newPlan.subjectId}
                  onChange={(e) => setNewPlan({ ...newPlan, subjectId: e.target.value })}
                  className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2"
                  required
                >
                  <option value="">Select Subject</option>
                  {subjects.map((subject) => (
                    <option key={subject._id} value={subject._id}>
                      {subject.name} ({subject.code})
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Topic/Chapter</label>
                <input
                  type="text"
                  value={newPlan.topic}
                  onChange={(e) => setNewPlan({ ...newPlan, topic: e.target.value })}
                  className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2"
                  placeholder="Enter topic or chapter name"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Planned Hours</label>
                <input
                  type="number"
                  value={newPlan.plannedHours}
                  onChange={(e) => setNewPlan({ ...newPlan, plannedHours: e.target.value })}
                  className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2"
                  placeholder="Hours to study"
                  min="0.5"
                  step="0.5"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Target Date (Optional)</label>
                <input
                  type="date"
                  value={newPlan.targetDate}
                  onChange={(e) => setNewPlan({ ...newPlan, targetDate: e.target.value })}
                  className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2"
                />
              </div>
            </div>
            <div className="flex justify-end space-x-3 mt-6">
              <button
                onClick={() => setShowAddPlan(false)}
                className="px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                onClick={addStudyPlan}
                className="px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-primary-600 hover:bg-primary-700"
              >
                Add Plan
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Study Plans List */}
      <div className="space-y-4">
        {planArray.length === 0 ? (
          <div className="bg-white shadow rounded-lg">
            <div className="px-4 py-5 sm:p-6 text-center">
              <Target className="mx-auto h-12 w-12 text-gray-400" />
              <h3 className="mt-2 text-sm font-medium text-gray-900">No study plans yet</h3>
              <p className="mt-1 text-sm text-gray-500">
                Create your first study plan to get organized.
              </p>
            </div>
          </div>
        ) : (
          <>
            {pendingPlans.length > 0 && (
              <div>
                <h2 className="text-lg font-medium text-gray-900 mb-3">Pending Plans</h2>
                <div className="space-y-3">
                  {pendingPlans.map((plan) => (
                    <div key={plan.id} className="bg-white border border-gray-200 rounded-lg p-4">
                      <div className="flex items-center justify-between">
                        <div className="flex-1">
                          <h3 className="text-sm font-medium text-gray-900">{plan.topic}</h3>
                          <p className="text-sm text-gray-500">{getSubjectName(plan.subjectId)}</p>
                          <div className="flex items-center mt-2 text-xs text-gray-500">
                            <Clock className="h-3 w-3 mr-1" />
                            {plan.plannedHours} hours
                            {plan.targetDate && (
                              <>
                                <Calendar className="h-3 w-3 ml-3 mr-1" />
                                {new Date(plan.targetDate).toLocaleDateString()}
                              </>
                            )}
                          </div>
                        </div>
                        <div className="flex items-center space-x-2">
                          <button
                            onClick={() => togglePlanCompletion(plan.id)}
                            className="text-green-600 hover:text-green-800"
                          >
                            <Check className="h-4 w-4" />
                          </button>
                          <button
                            onClick={() => deletePlan(plan.id)}
                            className="text-red-600 hover:text-red-800"
                          >
                            <X className="h-4 w-4" />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {completedPlans.length > 0 && (
              <div>
                <h2 className="text-lg font-medium text-gray-900 mb-3">Completed Plans</h2>
                <div className="space-y-3">
                  {completedPlans.map((plan) => (
                    <div key={plan.id} className="bg-green-50 border border-green-200 rounded-lg p-4">
                      <div className="flex items-center justify-between">
                        <div className="flex-1">
                          <h3 className="text-sm font-medium text-gray-900 line-through">{plan.topic}</h3>
                          <p className="text-sm text-gray-500">{getSubjectName(plan.subjectId)}</p>
                          <div className="flex items-center mt-2 text-xs text-gray-500">
                            <Check className="h-3 w-3 mr-1 text-green-600" />
                            Completed {plan.completedAt ? new Date(plan.completedAt).toLocaleDateString() : ''}
                          </div>
                        </div>
                        <button
                          onClick={() => deletePlan(plan.id)}
                          className="text-red-600 hover:text-red-800"
                        >
                          <X className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default StudyPlanner;