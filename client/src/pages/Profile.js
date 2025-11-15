import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { User, Mail, Phone, Car, MapPin, Star, Edit, Save, X } from 'lucide-react';
import axios from 'axios';
import toast from 'react-hot-toast';

const Profile = () => {
  const { user, updateProfile } = useAuth();
  const [loading, setLoading] = useState(false);
  const [editing, setEditing] = useState(false);
  const [vehicleEditing, setVehicleEditing] = useState(false);
  const [formData, setFormData] = useState({
    firstName: user?.firstName || '',
    lastName: user?.lastName || '',
    phone: user?.phone || '',
    profilePicture: user?.profilePicture || ''
  });
  const [vehicleData, setVehicleData] = useState({
    make: user?.vehicle?.make || '',
    model: user?.vehicle?.model || '',
    year: user?.vehicle?.year || '',
    color: user?.vehicle?.color || '',
    licensePlate: user?.vehicle?.licensePlate || ''
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleVehicleChange = (e) => {
    const { name, value } = e.target;
    setVehicleData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    
    try {
      const result = await updateProfile(formData);
      if (result.success) {
        setEditing(false);
      }
    } catch (error) {
      console.error('Error updating profile:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleVehicleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    
    try {
      const response = await axios.put('/api/users/vehicle', vehicleData);
      toast.success('Vehicle information updated successfully!');
      setVehicleEditing(false);
      // Update local user state
      window.location.reload(); // Simple refresh for now
    } catch (error) {
      console.error('Error updating vehicle:', error);
      toast.error('Failed to update vehicle information');
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = () => {
    setFormData({
      firstName: user?.firstName || '',
      lastName: user?.lastName || '',
      phone: user?.phone || '',
      profilePicture: user?.profilePicture || ''
    });
    setEditing(false);
  };

  const handleVehicleCancel = () => {
    setVehicleData({
      make: user?.vehicle?.make || '',
      model: user?.vehicle?.model || '',
      year: user?.vehicle?.year || '',
      color: user?.vehicle?.color || '',
      licensePlate: user?.vehicle?.licensePlate || ''
    });
    setVehicleEditing(false);
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-secondary-900 py-8">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Profile</h1>
          <p className="text-gray-600 mt-2">
            Manage your account information and preferences.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Profile Overview */}
          <div className="lg:col-span-1">
            <div className="card p-6">
              <div className="text-center mb-6">
                <div className="w-24 h-24 bg-primary-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  {user?.profilePicture ? (
                    <img 
                      src={user.profilePicture} 
                      alt="Profile" 
                      className="w-24 h-24 rounded-full object-cover"
                    />
                  ) : (
                    <User className="h-12 w-12 text-primary-600" />
                  )}
                </div>
                <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
                  {user?.firstName} {user?.lastName}
                </h2>
                <p className="text-gray-400 capitalize">{user?.role}</p>
                <div className="flex items-center justify-center mt-2">
                  <Star className="h-4 w-4 text-yellow-400 fill-current" />
                  <span className="ml-1 text-sm text-gray-600">
                    {user?.rating || 0} ({user?.totalRides || 0} rides)
                  </span>
                </div>
              </div>

              <div className="space-y-3">
                <div className="flex items-center space-x-3">
                  <Mail className="h-5 w-5 text-gray-400" />
                  <span className="text-sm text-gray-600">{user?.email}</span>
                </div>
                <div className="flex items-center space-x-3">
                  <Phone className="h-5 w-5 text-gray-400" />
                  <span className="text-sm text-gray-600">{user?.phone}</span>
                </div>
                {user?.role === 'driver' && user?.vehicle && (
                  <div className="flex items-center space-x-3">
                    <Car className="h-5 w-5 text-gray-400" />
                    <span className="text-sm text-gray-600">
                      {user.vehicle.year} {user.vehicle.make} {user.vehicle.model}
                    </span>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Profile Details */}
          <div className="lg:col-span-2 space-y-6">
            {/* Personal Information */}
            <div className="bg-white dark:bg-secondary-800 rounded-lg shadow">
              <div className="px-6 py-4 border-b border-gray-200 flex items-center justify-between">
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Personal Information</h3>
                {!editing ? (
                  <button
                    onClick={() => setEditing(true)}
                    className="flex items-center space-x-2 text-primary-600 hover:text-primary-700"
                  >
                    <Edit className="h-4 w-4" />
                    <span>Edit</span>
                  </button>
                ) : (
                  <div className="flex items-center space-x-2">
                    <button
                      onClick={handleSubmit}
                      disabled={loading}
                      className="btn btn-primary !px-3 !py-1"
                    >
                      <Save className="h-4 w-4" />
                      <span>{loading ? 'Saving...' : 'Save'}</span>
                    </button>
                    <button
                      onClick={handleCancel}
                      className="btn btn-secondary !px-3 !py-1"
                    >
                      <X className="h-4 w-4" />
                      <span>Cancel</span>
                    </button>
                  </div>
                )}
              </div>
              
              <div className="p-6">
                {editing ? (
                  <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label htmlFor="firstName" className="label">
                          First Name
                        </label>
                        <input
                          type="text"
                          id="firstName"
                          name="firstName"
                          value={formData.firstName}
                          onChange={handleChange}
                          className="input"
                          required
                        />
                      </div>
                      <div>
                        <label htmlFor="lastName" className="label">
                          Last Name
                        </label>
                        <input
                          type="text"
                          id="lastName"
                          name="lastName"
                          value={formData.lastName}
                          onChange={handleChange}
                          className="input"
                          required
                        />
                      </div>
                    </div>
                    <div>
                      <label htmlFor="phone" className="label">
                        Phone Number
                      </label>
                      <input
                        type="tel"
                        id="phone"
                        name="phone"
                        value={formData.phone}
                        onChange={handleChange}
                        className="input"
                        required
                      />
                    </div>
                    <div>
                      <label htmlFor="profilePicture" className="label">
                        Profile Picture URL (Optional)
                      </label>
                      <input
                        type="url"
                        id="profilePicture"
                        name="profilePicture"
                        value={formData.profilePicture}
                        onChange={handleChange}
                        className="input"
                        placeholder="https://example.com/image.jpg"
                      />
                    </div>
                  </form>
                ) : (
                  <div className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <p className="text-sm font-medium text-gray-700">First Name</p>
                        <p className="text-gray-900 dark:text-white">{user?.firstName}</p>
                      </div>
                      <div>
                        <p className="text-sm font-medium text-gray-700">Last Name</p>
                        <p className="text-gray-900 dark:text-white">{user?.lastName}</p>
                      </div>
                    </div>
                    <div>
                      <p className="text-sm font-medium text-gray-700">Phone Number</p>
                      <p className="text-gray-900 dark:text-white">{user?.phone}</p>
                    </div>
                    {user?.profilePicture && (
                      <div>
                        <p className="text-sm font-medium text-gray-700">Profile Picture</p>
                        <img 
                          src={user.profilePicture} 
                          alt="Profile" 
                          className="w-20 h-20 rounded-lg object-cover mt-2"
                        />
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>

            {/* Vehicle Information (Drivers Only) */}
            {user?.role === 'driver' && (
              <div className="bg-white dark:bg-secondary-800 rounded-lg shadow">
                <div className="px-6 py-4 border-b border-gray-200 flex items-center justify-between">
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Vehicle Information</h3>
                  {!vehicleEditing ? (
                    <button
                      onClick={() => setVehicleEditing(true)}
                      className="flex items-center space-x-2 text-primary-600 hover:text-primary-700"
                    >
                      <Edit className="h-4 w-4" />
                      <span>Edit</span>
                    </button>
                  ) : (
                    <div className="flex items-center space-x-2">
                      <button
                        onClick={handleVehicleSubmit}
                        disabled={loading}
                        className="btn btn-primary !px-3 !py-1"
                      >
                        <Save className="h-4 w-4" />
                        <span>{loading ? 'Saving...' : 'Save'}</span>
                      </button>
                      <button
                        onClick={handleVehicleCancel}
                        className="btn btn-secondary !px-3 !py-1"
                      >
                        <X className="h-4 w-4" />
                        <span>Cancel</span>
                      </button>
                    </div>
                  )}
                </div>
                
                <div className="p-6">
                  {vehicleEditing ? (
                    <form onSubmit={handleVehicleSubmit} className="space-y-4">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <label htmlFor="make" className="label">
                            Make
                          </label>
                          <input
                            type="text"
                            id="make"
                            name="make"
                            value={vehicleData.make}
                            onChange={handleVehicleChange}
                            className="input"
                            required
                          />
                        </div>
                        <div>
                          <label htmlFor="model" className="label">
                            Model
                          </label>
                          <input
                            type="text"
                            id="model"
                            name="model"
                            value={vehicleData.model}
                            onChange={handleVehicleChange}
                            className="input"
                            required
                          />
                        </div>
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <label htmlFor="year" className="label">
                            Year
                          </label>
                          <input
                            type="number"
                            id="year"
                            name="year"
                            value={vehicleData.year}
                            onChange={handleVehicleChange}
                            className="input"
                            min="1900"
                            max={new Date().getFullYear() + 1}
                            required
                          />
                        </div>
                        <div>
                          <label htmlFor="color" className="label">
                            Color
                          </label>
                          <input
                            type="text"
                            id="color"
                            name="color"
                            value={vehicleData.color}
                            onChange={handleVehicleChange}
                            className="input"
                            required
                          />
                        </div>
                      </div>
                      <div>
                        <label htmlFor="licensePlate" className="label">
                          License Plate
                        </label>
                        <input
                          type="text"
                          id="licensePlate"
                          name="licensePlate"
                          value={vehicleData.licensePlate}
                          onChange={handleVehicleChange}
                          className="input"
                          required
                        />
                      </div>
                    </form>
                  ) : (
                    <div className="space-y-4">
                      {user?.vehicle ? (
                        <>
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                              <p className="text-sm font-medium text-gray-700">Make</p>
                              <p className="text-gray-900">{user.vehicle.make}</p>
                            </div>
                            <div>
                              <p className="text-sm font-medium text-gray-700">Model</p>
                              <p className="text-gray-900">{user.vehicle.model}</p>
                            </div>
                          </div>
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                              <p className="text-sm font-medium text-gray-700">Year</p>
                              <p className="text-gray-900">{user.vehicle.year}</p>
                            </div>
                            <div>
                              <p className="text-sm font-medium text-gray-700">Color</p>
                              <p className="text-gray-900">{user.vehicle.color}</p>
                            </div>
                          </div>
                          <div>
                            <p className="text-sm font-medium text-gray-700">License Plate</p>
                            <p className="text-gray-900">{user.vehicle.licensePlate}</p>
                          </div>
                        </>
                      ) : (
                        <div className="text-center py-6">
                          <Car className="mx-auto h-12 w-12 text-gray-400" />
                          <h3 className="mt-2 text-sm font-medium text-gray-900">No vehicle information</h3>
                          <p className="mt-1 text-sm text-gray-500">
                            Add your vehicle details to start accepting rides.
                          </p>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Account Statistics */}
            <div className="bg-white rounded-lg shadow">
              <div className="px-6 py-4 border-b border-gray-200">
                <h3 className="text-lg font-semibold text-gray-900">Account Statistics</h3>
              </div>
              <div className="p-6">
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div className="text-center">
                    <p className="text-2xl font-bold text-primary-600">{user?.totalRides || 0}</p>
                    <p className="text-sm text-gray-600">Total Rides</p>
                  </div>
                  <div className="text-center">
                    <p className="text-2xl font-bold text-green-600">{user?.rating || 0}</p>
                    <p className="text-sm text-gray-600">Rating</p>
                  </div>
                  <div className="text-center">
                    <p className="text-2xl font-bold text-blue-600">
                      {user?.isVerified ? 'Yes' : 'No'}
                    </p>
                    <p className="text-sm text-gray-600">Verified</p>
                  </div>
                  <div className="text-center">
                    <p className="text-2xl font-bold text-purple-600">
                      {user?.isOnline ? 'Online' : 'Offline'}
                    </p>
                    <p className="text-sm text-gray-600">Status</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Profile;
