import React, { useState, useEffect } from 'react';
import { adminAPI } from '../../services/api';
import { Plus, Edit, Trash2, User, Mail, BookOpen } from 'lucide-react';
import toast from 'react-hot-toast';

const FacultyManagement = () => {
  const [faculty, setFaculty] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [showAssignModal, setShowAssignModal] = useState(false);
  const [editingFaculty, setEditingFaculty] = useState(null);
  const [selectedFaculty, setSelectedFaculty] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    department: 'CSE'
  });
  const [assignmentData, setAssignmentData] = useState({
    facultyId: '',
    subjectIds: []
  });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [facultyRes, subjectsRes] = await Promise.all([
        adminAPI.getFaculty(),
        adminAPI.getSubjects()
      ]);
      setFaculty(facultyRes.data.faculty || []);
      setSubjects(subjectsRes.data.subjects || []);
    } catch (error) {
      console.error('Fetch data error:', error);
      toast.error(error.response?.data?.message || 'Failed to fetch data');
      setFaculty([]);
      setSubjects([]);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Validate form data
    if (!formData.name.trim()) {
      toast.error('Name is required');
      return;
    }
    if (!formData.email.trim()) {
      toast.error('Email is required');
      return;
    }
    if (!editingFaculty && !formData.password.trim()) {
      toast.error('Password is required for new faculty');
      return;
    }
    
    try {
      if (editingFaculty) {
        await adminAPI.updateFaculty(editingFaculty._id, {
          name: formData.name.trim(),
          email: formData.email.trim(),
          department: formData.department.trim()
        });
        toast.success('Faculty updated successfully');
      } else {
        await adminAPI.createFaculty({
          name: formData.name.trim(),
          email: formData.email.trim(),
          password: formData.password,
          department: formData.department.trim(),
          role: 'faculty'
        });
        toast.success('Faculty created successfully');
      }
      setShowModal(false);
      setEditingFaculty(null);
      setFormData({ name: '', email: '', password: '', department: 'CSE' });
      fetchData();
    } catch (error) {
      console.error('Faculty save error:', error);
      const errorMessage = error.response?.data?.message || 'Failed to save faculty';
      toast.error(errorMessage);
    }
  };

  const handleAssignSubjects = async (e) => {
    e.preventDefault();
    try {
      for (const subjectId of assignmentData.subjectIds) {
        await adminAPI.assignFaculty({ subjectId, facultyId: assignmentData.facultyId });
      }
      toast.success('Subjects assigned successfully');
      setShowAssignModal(false);
      setAssignmentData({ facultyId: '', subjectIds: [] });
      fetchData();
    } catch (error) {
      toast.error('Failed to assign subjects');
    }
  };

  const handleEdit = (faculty) => {
    setEditingFaculty(faculty);
    setFormData({
      name: faculty.name,
      email: faculty.email,
      password: '',
      department: 'CSE'
    });
    setShowModal(true);
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this faculty member?')) {
      try {
        await adminAPI.deleteFaculty(id);
        toast.success('Faculty deleted successfully');
        fetchData();
      } catch (error) {
        console.error('Delete faculty error:', error);
        toast.error(error.response?.data?.message || 'Failed to delete faculty');
      }
    }
  };

  const openAssignModal = (faculty) => {
    setSelectedFaculty(faculty);
    setAssignmentData({ facultyId: faculty._id, subjectIds: [] });
    setShowAssignModal(true);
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
          <h1 className="text-2xl font-bold text-gray-900">Faculty Management</h1>
          <p className="mt-1 text-sm text-gray-600">Manage faculty members and subject assignments</p>
        </div>
        <button
          onClick={() => setShowModal(true)}
          className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-primary-600 hover:bg-primary-700"
        >
          <Plus className="h-4 w-4 mr-2" />
          Add Faculty
        </button>
      </div>

      <div className="bg-white shadow overflow-hidden sm:rounded-md">
        <ul className="divide-y divide-gray-200">
          {faculty.map((f) => (
            <li key={f._id} className="px-6 py-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center">
                  <User className="h-5 w-5 text-gray-400 mr-3" />
                  <div>
                    <p className="text-sm font-medium text-gray-900">{f.name}</p>
                    <p className="text-sm text-gray-500 flex items-center">
                      <Mail className="h-3 w-3 mr-1" />
                      {f.email}
                      {f.subjects && f.subjects.length > 0 && (
                        <span className="ml-3 inline-flex items-center">
                          <BookOpen className="h-3 w-3 mr-1" />
                          {f.subjects.length} subjects
                        </span>
                      )}
                    </p>
                  </div>
                </div>
                <div className="flex space-x-2">
                  <button
                    onClick={() => openAssignModal(f)}
                    className="text-green-600 hover:text-green-900 text-xs px-2 py-1 border border-green-600 rounded"
                  >
                    Assign Subjects
                  </button>
                  <button
                    onClick={() => handleEdit(f)}
                    className="text-indigo-600 hover:text-indigo-900"
                  >
                    <Edit className="h-4 w-4" />
                  </button>
                  <button
                    onClick={() => handleDelete(f._id)}
                    className="text-red-600 hover:text-red-900"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </li>
          ))}
        </ul>
      </div>

      {/* Add/Edit Faculty Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
          <div className="relative top-20 mx-auto p-5 border w-96 shadow-lg rounded-md bg-white">
            <h3 className="text-lg font-bold text-gray-900 mb-4">
              {editingFaculty ? 'Edit Faculty' : 'Add New Faculty'}
            </h3>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700">Name</label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Email</label>
                <input
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2"
                  required
                />
              </div>
              {!editingFaculty && (
                <div>
                  <label className="block text-sm font-medium text-gray-700">Password</label>
                  <input
                    type="password"
                    value={formData.password}
                    onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                    className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2"
                    required
                  />
                </div>
              )}
              <div>
                <label className="block text-sm font-medium text-gray-700">Department</label>
                <input
                  type="text"
                  value={formData.department}
                  onChange={(e) => setFormData({ ...formData, department: e.target.value })}
                  className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2"
                  required
                />
              </div>
              <div className="flex justify-end space-x-3 pt-4">
                <button
                  type="button"
                  onClick={() => {
                    setShowModal(false);
                    setEditingFaculty(null);
                    setFormData({ name: '', email: '', password: '', department: 'CSE' });
                  }}
                  className="px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-primary-600 hover:bg-primary-700"
                >
                  {editingFaculty ? 'Update' : 'Create'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Assign Subjects Modal */}
      {showAssignModal && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
          <div className="relative top-20 mx-auto p-5 border w-96 shadow-lg rounded-md bg-white">
            <h3 className="text-lg font-bold text-gray-900 mb-4">
              Assign Subjects to {selectedFaculty?.name}
            </h3>
            <form onSubmit={handleAssignSubjects} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Select Subjects</label>
                <div className="max-h-48 overflow-y-auto border border-gray-300 rounded-md p-2">
                  {subjects.filter(s => !s.facultyId || s.facultyId._id !== selectedFaculty?._id).map((subject) => (
                    <label key={subject._id} className="flex items-center space-x-2 p-1">
                      <input
                        type="checkbox"
                        value={subject._id}
                        onChange={(e) => {
                          if (e.target.checked) {
                            setAssignmentData({
                              ...assignmentData,
                              subjectIds: [...assignmentData.subjectIds, subject._id]
                            });
                          } else {
                            setAssignmentData({
                              ...assignmentData,
                              subjectIds: assignmentData.subjectIds.filter(id => id !== subject._id)
                            });
                          }
                        }}
                        className="rounded"
                      />
                      <span className="text-sm">{subject.name} ({subject.code})</span>
                    </label>
                  ))}
                </div>
              </div>
              <div className="flex justify-end space-x-3 pt-4">
                <button
                  type="button"
                  onClick={() => {
                    setShowAssignModal(false);
                    setAssignmentData({ facultyId: '', subjectIds: [] });
                  }}
                  className="px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-primary-600 hover:bg-primary-700"
                >
                  Assign Subjects
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default FacultyManagement;