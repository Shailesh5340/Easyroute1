import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { useAuth } from '../contexts/AuthContext';
import { Users, Car, DollarSign, AlertTriangle, BarChart3 } from 'lucide-react';
import { Navigate } from 'react-router-dom';
import UsersTable from '../components/admin/UsersTable';
import RidesTable from '../components/admin/RidesTable';

const StatCard = ({ icon, label, value, color }) => (
  <div className="bg-white dark:bg-secondary-800 rounded-lg shadow p-6">
    <div className="flex items-center">
      <div className={`p-2 ${color} rounded-lg`}>
        {icon}
      </div>
      <div className="ml-4">
        <p className="text-sm font-medium text-gray-600 dark:text-gray-300">{label}</p>
        <p className="text-2xl font-bold text-gray-900 dark:text-white">{value}</p>
      </div>
    </div>
  </div>
);

const tabs = ['Overview', 'Users', 'Rides'];

const AdminDashboard = () => {
  const { user, loading } = useAuth();
  const [summary, setSummary] = useState(null);
  const [engagement, setEngagement] = useState(null);
  const [activeTab, setActiveTab] = useState('Overview');

  useEffect(() => {
    const load = async () => {
      try {
        const [s, e] = await Promise.all([
          axios.get('/api/admin/metrics/summary'),
          axios.get('/api/admin/metrics/engagement')
        ]);
        setSummary(s.data);
        setEngagement(e.data);
      } catch (err) {
        // noop
      }
    };
    load();
  }, []);

  if (loading) return null;
  if (!user || user.role !== 'admin') return <Navigate to="/" />;

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-secondary-900 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-6 flex items-center justify-between">
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Admin Dashboard</h1>
          <div className="flex items-center space-x-3">
            <div className="text-sm text-gray-500 dark:text-gray-300">Signed in as</div>
            <div className="text-sm font-medium text-gray-900 dark:text-white">{user.email}</div>
          </div>
        </div>

        {/* Tabs */}
        <div className="mb-6">
          <div className="flex space-x-2">
            {tabs.map((t) => (
              <button
                key={t}
                onClick={() => setActiveTab(t)}
                className={`px-4 py-2 rounded-md text-sm font-medium ${activeTab === t ? 'bg-primary-600 text-white' : 'bg-white dark:bg-secondary-800 text-gray-700 dark:text-gray-200 shadow-sm'}`}
              >
                {t}
              </button>
            ))}
          </div>
        </div>

        {activeTab === 'Overview' && (
          <>
            {summary && (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                <StatCard icon={<Users className="h-6 w-6 text-blue-600" />} label="Users" value={summary.usersCount} color="bg-blue-100" />
                <StatCard icon={<Car className="h-6 w-6 text-green-600" />} label="Rides" value={summary.totalRides} color="bg-green-100" />
                <StatCard icon={<AlertTriangle className="h-6 w-6 text-yellow-600" />} label="Cancelled" value={summary.cancelledRides} color="bg-yellow-100" />
                <StatCard icon={<DollarSign className="h-6 w-6 text-purple-600" />} label="Revenue" value={`$${summary.revenue}`} color="bg-purple-100" />
              </div>
            )}

            {engagement && (
              <div className="bg-white dark:bg-secondary-800 rounded-lg shadow p-6 mb-8">
                <div className="flex items-center mb-4">
                  <div className="p-2 bg-indigo-100 dark:bg-indigo-900/30 rounded-lg">
                    <BarChart3 className="h-6 w-6 text-indigo-600 dark:text-indigo-300" />
                  </div>
                  <h2 className="ml-3 text-lg font-semibold text-gray-900 dark:text-white">Engagement</h2>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <p className="text-sm text-gray-600 dark:text-gray-300">DAU</p>
                    <p className="text-2xl font-bold text-gray-900 dark:text-white">{engagement.dau}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600 dark:text-gray-300">MAU</p>
                    <p className="text-2xl font-bold text-gray-900 dark:text-white">{engagement.mau}</p>
                  </div>
                </div>
              </div>
            )}
          </>
        )}

        {activeTab === 'Users' && (
          <div className="mb-8">
            <UsersTable />
          </div>
        )}

        {activeTab === 'Rides' && (
          <div className="mb-8">
            <RidesTable />
          </div>
        )}

      </div>
    </div>
  );
};

export default AdminDashboard;


