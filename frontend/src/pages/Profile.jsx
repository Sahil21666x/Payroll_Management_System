import { useState, useEffect } from 'react';
import { User, Mail, Phone, MapPin, Calendar, DollarSign, Building, Badge, Edit2, Save, X, Camera } from 'lucide-react';

import { api } from '../api';

const Profile = () => {
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [editData, setEditData] = useState({});

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      if (!token) {
        console.error('No token found');
        setLoading(false);
        return;
      }
      
      const response = await api.getProfile(token);
      console.log(response, 'Fetched profile data:');
      
      setProfile(response.user || response);
      setEditData(response.user || response);
    } catch (error) {
      console.error('Error fetching profile:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = () => {
    setEditing(true);
    setEditData(profile);
  };

  const handleCancel = () => {
    setEditing(false);
    setEditData(profile);
  };

  const handleSave = async () => {
    try {
      setSaving(true);
      const token = localStorage.getItem('token');
      
      // Only send editable fields
      const updateData = {
        profile: {
          firstName: editData.profile?.firstName,
          lastName: editData.profile?.lastName,
          phone: editData.profile?.phone,
          address: editData.profile?.address,
          emergencyContact: editData.profile?.emergencyContact,
        }
      };

      await api.updateProfile(updateData, token);
      setProfile({ ...profile, ...editData });
      setEditing(false);
      alert('Profile updated successfully!');
    } catch (error) {
      console.error('Error updating profile:', error);
      alert('Error updating profile. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  const handleInputChange = (field, value, nestedField = null) => {
    setEditData(prev => {
      if (nestedField) {
        return {
          ...prev,
          [field]: {
            ...prev[field],
            [nestedField]: value
          }
        };
      }
      return {
        ...prev,
        [field]: value
      };
    });
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const formatSalary = (amount) => {
    if (!amount) return 'N/A';
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(amount);
  };

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto p-6">
        <div className="animate-pulse">
          <div className="bg-white rounded-lg shadow-sm border p-6 mb-6">
            <div className="flex items-center space-x-4 mb-6">
              <div className="w-20 h-20 bg-gray-200 rounded-full"></div>
              <div className="space-y-2">
                <div className="h-6 bg-gray-200 rounded w-48"></div>
                <div className="h-4 bg-gray-200 rounded w-32"></div>
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {[1, 2, 3, 4, 5, 6].map(i => (
                <div key={i} className="space-y-2">
                  <div className="h-4 bg-gray-200 rounded w-24"></div>
                  <div className="h-6 bg-gray-200 rounded w-full"></div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="max-w-4xl mx-auto p-6">
        <div className="text-center py-12">
          <User className="w-12 h-12 text-gray-400 mx-auto mb-4" />
          <p className="text-gray-500">Unable to load profile information</p>
          <button
            onClick={fetchProfile}
            className="mt-4 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto p-6 space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Employee Profile</h1>
          <p className="text-gray-600 mt-1">Manage your personal and employment information</p>
        </div>
        {!editing ? (
          <button
            onClick={handleEdit}
            className="bg-blue-600 text-white px-4 py-2 rounded-lg flex items-center gap-2 hover:bg-blue-700 transition-colors"
          >
            <Edit2 className="w-4 h-4" />
            Edit Profile
          </button>
        ) : (
          <div className="flex gap-2">
            <button
              onClick={handleCancel}
              className="bg-gray-500 text-white px-4 py-2 rounded-lg flex items-center gap-2 hover:bg-gray-600 transition-colors"
            >
              <X className="w-4 h-4" />
              Cancel
            </button>
            <button
              onClick={handleSave}
              disabled={saving}
              className="bg-green-600 text-white px-4 py-2 rounded-lg flex items-center gap-2 hover:bg-green-700 transition-colors disabled:opacity-50"
            >
              <Save className="w-4 h-4" />
              {saving ? 'Saving...' : 'Save Changes'}
            </button>
          </div>
        )}
      </div>

      {/* Main Profile Card */}
      <div className="bg-white rounded-lg shadow-sm border p-6">
        {/* Profile Header */}
        <div className="flex items-center space-x-6 mb-8 pb-6 border-b border-gray-200">
          <div className="relative">
            <div className="w-20 h-20 bg-blue-600 rounded-full flex items-center justify-center text-white text-2xl font-bold">
              {profile.firstName?.charAt(0)}{profile.lastName?.charAt(0)}
            </div>
            <button className="absolute -bottom-2 -right-2 bg-white border-2 border-gray-200 rounded-full p-1 hover:bg-gray-50">
              <Camera className="w-3 h-3 text-gray-600" />
            </button>
          </div>
          <div className="flex-1">
            <h2 className="text-2xl font-bold text-gray-900">
              {profile.firstName} {profile.lastName}
            </h2>
            <p className="text-gray-600 mt-1">{profile?.position || 'N/A'}</p>
            <div className="flex items-center gap-4 mt-2 text-sm text-gray-500">
              <span className="flex items-center gap-1">
                <Badge className="w-4 h-4" />
                ID: {profile?.employeeId || 'N/A'}
              </span>
              <span className="flex items-center gap-1">
                <Building className="w-4 h-4" />
                {profile.department || 'N/A'}
              </span>
            </div>
          </div>
        </div>

        {/* Personal Information */}
        <div className="mb-8">
          <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
            <User className="w-5 h-5" />
            Personal Information
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-600 mb-2">First Name</label>
              {editing ? (
                <input
                  type="text"
                  value={editData?.firstName || ''}
                  onChange={(e) => handleInputChange('profile', e.target.value, 'firstName')}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
              ) : (
                <p className="text-gray-900 py-2">{profile?.firstName || 'N/A'}</p>
              )}
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-600 mb-2">Last Name</label>
              {editing ? (
                <input
                  type="text"
                  value={editData?.lastName || ''}
                  onChange={(e) => handleInputChange('profile', e.target.value, 'lastName')}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
              ) : (
                <p className="text-gray-900 py-2">{profile?.lastName || 'N/A'}</p>
              )}
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-600 mb-2 flex items-center gap-1">
                <Mail className="w-4 h-4" />
                Email
              </label>
              <p className="text-gray-900 py-2">{profile.email || 'N/A'}</p>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-600 mb-2 flex items-center gap-1">
                <Phone className="w-4 h-4" />
                Phone
              </label>
              {editing ? (
                <input
                  type="tel"
                  value={editData?.phone || ''}
                  onChange={(e) => handleInputChange('profile', e.target.value, 'phone')}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
              ) : (
                <p className="text-gray-900 py-2">{profile?.phone || 'N/A'}</p>
              )}
            </div>
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-600 mb-2 flex items-center gap-1">
                <MapPin className="w-4 h-4" />
                Address
              </label>
              {editing ? (
                <textarea
                  value={editData?.address || ''}
                  onChange={(e) => handleInputChange('profile', e.target.value, 'address')}
                  rows="2"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
              ) : (
                <p className="text-gray-900 py-2">{profile?.address || 'N/A'}</p>
              )}
            </div>
          </div>
        </div>

        {/* Employment Information */}
        <div className="mb-8">
          <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
            <Building className="w-5 h-5" />
            Employment Information
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-600 mb-2">Employee ID</label>
              <p className="text-gray-900 py-2">{profile?.employeeId || 'N/A'}</p>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-600 mb-2">Department</label>
              <p className="text-gray-900 py-2">{profile?.department || 'N/A'}</p>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-600 mb-2">Position</label>
              <p className="text-gray-900 py-2">{profile?.position || 'N/A'}</p>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-600 mb-2 flex items-center gap-1">
                <Calendar className="w-4 h-4" />
                Hire Date
              </label>
              <p className="text-gray-900 py-2">{formatDate(profile?.hireDate)}</p>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-600 mb-2 flex items-center gap-1">
                <DollarSign className="w-4 h-4" />
                Base Salary
              </label>
              <p className="text-gray-900 py-2">{formatSalary(profile?.baseSalary)}</p>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-600 mb-2">Employment Status</label>
              <span className={`inline-flex px-2 py-1 rounded-full text-xs font-medium ${
                profile.profile?.employmentStatus === 'active' 
                  ? 'bg-green-100 text-green-800' 
                  : 'bg-red-100 text-red-800'
              }`}>
                {profile.profile?.employmentStatus?.charAt(0).toUpperCase() + profile?.employmentStatus?.slice(1) || 'N/A'}
              </span>
            </div>
          </div>
        </div>

        {/* Emergency Contact */}
        <div>
          <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
            <Phone className="w-5 h-5" />
            Emergency Contact
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-600 mb-2">Name</label>
              {editing ? (
                <input
                  type="text"
                  value={editData.profile?.emergencyContact?.name || ''}
                  onChange={(e) => handleInputChange('profile', { 
                    ...editData.profile?.emergencyContact, 
                    name: e.target.value 
                  }, 'emergencyContact')}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
              ) : (
                <p className="text-gray-900 py-2">{profile.profile?.emergencyContact?.name || 'N/A'}</p>
              )}
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-600 mb-2">Phone</label>
              {editing ? (
                <input
                  type="tel"
                  value={editData.profile?.emergencyContact?.phone || ''}
                  onChange={(e) => handleInputChange('profile', { 
                    ...editData.profile?.emergencyContact, 
                    phone: e.target.value 
                  }, 'emergencyContact')}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
              ) : (
                <p className="text-gray-900 py-2">{profile.profile?.emergencyContact?.phone || 'N/A'}</p>
              )}
            </div>
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-600 mb-2">Relationship</label>
              {editing ? (
                <input
                  type="text"
                  value={editData.profile?.emergencyContact?.relationship || ''}
                  onChange={(e) => handleInputChange('profile', { 
                    ...editData.profile?.emergencyContact, 
                    relationship: e.target.value 
                  }, 'emergencyContact')}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
              ) : (
                <p className="text-gray-900 py-2">{profile.profile?.emergencyContact?.relationship || 'N/A'}</p>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Account Information */}
      <div className="bg-white rounded-lg shadow-sm border p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Account Information</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-medium text-gray-600 mb-2">Role</label>
            <span className="inline-flex px-2 py-1 bg-blue-100 text-blue-800 rounded-full text-sm font-medium">
              {profile.role?.charAt(0).toUpperCase() + profile.role?.slice(1) || 'N/A'}
            </span>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-600 mb-2">Account Created</label>
            <p className="text-gray-900 py-2">{formatDate(profile.createdAt)}</p>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-600 mb-2">Last Updated</label>
            <p className="text-gray-900 py-2">{formatDate(profile.updatedAt)}</p>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-600 mb-2">Account Status</label>
            <span className={`inline-flex px-2 py-1 rounded-full text-xs font-medium ${
              profile.isActive ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
            }`}>
              {profile.isActive ? 'Active' : 'Inactive'}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Profile;