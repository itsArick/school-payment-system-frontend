import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../utils/api';
import TransactionTable from '../components/TransactionTable';
import LoadingSpinner from '../components/LoadingSpinner';
import { formatCurrency } from '../utils/helpers';
import { School, TrendingUp, Users } from 'lucide-react';

const Schools = () => {
  const navigate = useNavigate();
  const [selectedSchool, setSelectedSchool] = useState('');
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [stats, setStats] = useState({
    total: 0,
    totalAmount: 0,
    successCount: 0
  });

  const schools = [
    { id: '65b0e6293e9f76a9694d84b4', name: 'Delhi Public School' },
    { id: '65b0e6293e9f76a9694d84b5', name: 'Ryan International School' },
    { id: '65b0e6293e9f76a9694d84b6', name: 'DAV Public School' },
    { id: '65b0e6293e9f76a9694d84b7', name: 'Kendriya Vidyalaya' }
  ];

  const fetchSchoolTransactions = async (schoolId) => {
    if (!schoolId) return;

    try {
      setLoading(true);
      const response = await api.get(`/transactions/school/${schoolId}?limit=20`);
      
      if (response.data.success) {
        const txns = response.data.data.transactions;
        setTransactions(txns);
        
        // Calculate stats
        const totalAmount = txns.reduce((sum, t) => sum + (t.order_amount || 0), 0);
        const successCount = txns.filter(t => t.status === 'success').length;
        
        setStats({
          total: txns.length,
          totalAmount,
          successCount
        });
      }
    } catch (error) {
      console.error('Fetch school transactions error:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSchoolChange = (schoolId) => {
    setSelectedSchool(schoolId);
    if (schoolId) {
      fetchSchoolTransactions(schoolId);
    } else {
      setTransactions([]);
      setStats({ total: 0, totalAmount: 0, successCount: 0 });
    }
  };

  const selectedSchoolName = schools.find(s => s.id === selectedSchool)?.name || '';

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">School-wise Transactions</h1>
        <p className="text-gray-600">View transactions by specific school</p>
      </div>

      {/* School Selection */}
      <div className="card">
        <div className="max-w-md">
          <label htmlFor="school-select" className="block text-sm font-medium text-gray-700 mb-2">
            Select School
          </label>
          <select
            id="school-select"
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
            value={selectedSchool}
            onChange={(e) => handleSchoolChange(e.target.value)}
          >
            <option value="">Choose a school...</option>
            {schools.map(school => (
              <option key={school.id} value={school.id}>
                {school.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* School Stats */}
      {selectedSchool && !loading && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="card">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <div className="p-3 rounded-lg bg-primary-500">
                  <School className="h-6 w-6 text-white" />
                </div>
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-500">Total Transactions</p>
                <p className="text-2xl font-semibold text-gray-900">{stats.total}</p>
              </div>
            </div>
          </div>

          <div className="card">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <div className="p-3 rounded-lg bg-green-500">
                  <TrendingUp className="h-6 w-6 text-white" />
                </div>
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-500">Total Revenue</p>
                <p className="text-2xl font-semibold text-gray-900">
                  {formatCurrency(stats.totalAmount)}
                </p>
              </div>
            </div>
          </div>

          <div className="card">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <div className="p-3 rounded-lg bg-blue-500">
                  <Users className="h-6 w-6 text-white" />
                </div>
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-500">Success Rate</p>
                <p className="text-2xl font-semibold text-gray-900">
                  {stats.total > 0 ? ((stats.successCount / stats.total) * 100).toFixed(1) : 0}%
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Loading State */}
      {loading && (
        <div className="flex justify-center items-center h-32">
          <LoadingSpinner size="large" />
        </div>
      )}

      {/* Transactions Table */}
      {selectedSchool && !loading && (
        <div>
          <div className="mb-4">
            <h2 className="text-lg font-medium text-gray-900">
              Transactions for {selectedSchoolName}
            </h2>
          </div>
          
          <TransactionTable
            transactions={transactions}
            loading={false}
            onRowClick={(transaction) => {
              navigate('/transactions', { 
                state: { selectedTransaction: transaction } 
              });
            }}
          />
        </div>
      )}

      {/* Empty State */}
      {!selectedSchool && (
        <div className="card text-center py-12">
          <School className="mx-auto h-12 w-12 text-gray-400 mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">
            Select a School
          </h3>
          <p className="text-gray-500">
            Choose a school from the dropdown above to view its transactions
          </p>
        </div>
      )}
    </div>
  );
};

export default Schools;