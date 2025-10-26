import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { studentAPI } from '../services/api';
import axios from 'axios';
import toast from 'react-hot-toast';
import { GraduationCap, Users } from 'lucide-react';

const YearSectionSelection = () => {
  const { user, refreshUser } = useAuth();
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    yearId: '',
    sectionId: ''
  });
  const [years, setYears] = useState([]);
  const [sections, setSections] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchYearsAndSections();
  }, []);

  const fetchYearsAndSections = async () => {
    try {
      const [yearsRes, sectionsRes] = await Promise.all([
        axios.get('/api/public/years'),
        axios.get('/api/public/sections')
      ]);
      setYears(yearsRes.data.years);
      setSections(sectionsRes.data.sections);
    } catch (error) {
      console.error('Error fetching data:', error);
      toast.error('Failed to load years and sections. Please refresh the page.');
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value,
      // Reset section when year changes
      ...(name === 'yearId' && { sectionId: '' })
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const result = await studentAPI.updateYearSection(formData);
      if (result.data.success) {
        await refreshUser(); // Refresh user data
        toast.success('Year and section updated successfully!');
        navigate('/student/dashboard');
      }
    } catch (error) {
      console.error('Update error:', error);
      toast.error(error.response?.data?.message || 'Failed to update year and section');
    } finally {
      setLoading(false);
    }
  };

  const getFilteredSections = () => {
    return sections.filter(section => section.yearId._id === formData.yearId);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-8">
        <div>
          <div className="mx-auto h-12 w-12 flex items-center justify-center rounded-full bg-primary-100">
            <GraduationCap className="h-8 w-8 text-primary-600" />
          </div>
          <h2 className="mt-6 text-center text-3xl font-extrabold text-gray-900">
            Select Your Year & Section
          </h2>
          <p className="mt-2 text-center text-sm text-gray-600">
            Welcome {user?.name}! Please select your academic year and section to continue.
          </p>
        </div>
        
        <form className="mt-8 space-y-6" onSubmit={handleSubmit}>
          <div className="space-y-4">
            <div>
              <label htmlFor="yearId" className="block text-sm font-medium text-gray-700">
                Academic Year
              </label>
              <div className="mt-1 relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <GraduationCap className="h-5 w-5 text-gray-400" />
                </div>
                <select
                  id="yearId"
                  name="yearId"
                  required
                  className="appearance-none relative block w-full pl-10 pr-3 py-2 border border-gray-300 text-gray-900 rounded-md focus:outline-none focus:ring-primary-500 focus:border-primary-500 sm:text-sm"
                  value={formData.yearId}
                  onChange={handleChange}
                >
                  <option value="">Select Your Year</option>
                  {years.map((year) => (
                    <option key={year._id} value={year._id}>
                      {year.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label htmlFor="sectionId" className="block text-sm font-medium text-gray-700">
                Section
              </label>
              <div className="mt-1 relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Users className="h-5 w-5 text-gray-400" />
                </div>
                <select
                  id="sectionId"
                  name="sectionId"
                  required
                  className="appearance-none relative block w-full pl-10 pr-3 py-2 border border-gray-300 text-gray-900 rounded-md focus:outline-none focus:ring-primary-500 focus:border-primary-500 sm:text-sm"
                  value={formData.sectionId}
                  onChange={handleChange}
                  disabled={!formData.yearId}
                >
                  <option value="">Select Your Section</option>
                  {getFilteredSections().map((section) => (
                    <option key={section._id} value={section._id}>
                      Section {section.name}
                    </option>
                  ))}
                </select>
              </div>
              {!formData.yearId && (
                <p className="mt-1 text-sm text-gray-500">Please select a year first</p>
              )}
            </div>
          </div>

          <div>
            <button
              type="submit"
              disabled={loading || !formData.yearId || !formData.sectionId}
              className="group relative w-full flex justify-center py-2 px-4 border border-transparent text-sm font-medium rounded-md text-white bg-primary-600 hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? 'Updating...' : 'Continue to Dashboard'}
            </button>
          </div>

          <div className="text-center">
            <p className="text-sm text-gray-600">
              You can change this later from your dashboard settings.
            </p>
          </div>
        </form>
      </div>
    </div>
  );
};

export default YearSectionSelection;