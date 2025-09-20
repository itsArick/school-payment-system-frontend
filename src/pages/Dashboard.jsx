import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../utils/api';
import { formatCurrency } from '../utils/helpers';
import LoadingSpinner from '../components/LoadingSpinner';
import TransactionTable from '../components/TransactionTable';
import { 
  CreditCard, 
  TrendingUp, 
  Users, 
  AlertCircle,
  DollarSign
} from 'lucide-react';

const StatCard = ({ title, value, subtitle, icon: Icon, color = 'primary' }) => {
  const colorClasses = {
    primary: 'bg-primary-500',
    success: 'bg-green-500',
    warning: 'bg-yellow-500',
    error: 'bg-red-500',
  };

  return (
    <div className="card">
      <div className="flex items-center">
        <div className="flex-shrink-0">
          <div className={`p-3 rounded-lg ${colorClasses[color]}`}>
            <Icon className="h-6 w-6 text-white" />
          </div>
        </div>
        <div className="ml-5 w-0 flex-1">
          <dl>
            <dt className="text-sm font-medium text-gray-500 truncate">
              {title}
            </dt>
            <dd className="flex items-baseline">
              <div className="text-2xl font-semibold text-gray-900">
                {value}
              </div>
              {subtitle && (
                <div className="ml-2 text-sm text-gray-500">
                  {subtitle}
                </div>
              )}
            </dd>
          </dl>
        </div>
      </div>
    </div>
  );
};

const Dashboard = () => {
  const navigate = useNavigate();
  const [stats, setStats] = useState({
    total: 0,
    success: 0,
    pending: 0,
    failed: 0,
    totalAmount: 0
  });
  const [recentTransactions, setRecentTransactions] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const response = await api.get('/transactions?limit=10&sort=payment_time&order=desc');
      
      if (response.data.success) {
        const transactions = response.data.data.transactions;
        setRecentTransactions(transactions);
        
        // Calculate stats
        const successCount = transactions.filter(t => t.status === 'success').length;
        const pendingCount = transactions.filter(t => t.status === 'pending').length;
        const failedCount = transactions.filter(t => t.status === 'failed').length;
        const totalAmount = transactions.reduce((sum, t) => sum + (t.order_amount || 0), 0);
        
        setStats({
          total: transactions.length,
          success: successCount,
          pending: pendingCount,
          failed: failedCount,
          totalAmount
        });
      }
    } catch (error) {
      console.error('Dashboard data fetch error:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleTransactionClick = (transaction) => {
    navigate('/transactions', { state: { selectedTransaction: transaction } });
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-96">
        <LoadingSpinner size="large" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
        <p className="text-gray-600">Overview of payment transactions</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard
          title="Total Transactions"
          value={stats.total}
          icon={CreditCard}
          color="primary"
        />
        <StatCard
          title="Successful"
          value={stats.success}
          subtitle={`${((stats.success / stats.total) * 100 || 0).toFixed(1)}%`}
          icon={TrendingUp}
          color="success"
        />
        <StatCard
          title="Pending"
          value={stats.pending}
          subtitle={`${((stats.pending / stats.total) * 100 || 0).toFixed(1)}%`}
          icon={Users}
          color="warning"
        />
        <StatCard
          title="Failed"
          value={stats.failed}
          subtitle={`${((stats.failed / stats.total) * 100 || 0).toFixed(1)}%`}
          icon={AlertCircle}
          color="error"
        />
      </div>

      {/* Total Revenue */}
      <div className="card">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-lg font-medium text-gray-900">Total Revenue (Recent)</h3>
            <div className="mt-2 text-3xl font-bold text-green-600">
              {formatCurrency(stats.totalAmount)}
            </div>
          </div>
          <div className="p-3 bg-green-100 rounded-lg">
            <DollarSign className="h-8 w-8 text-green-600" />
          </div>
        </div>
      </div>

      {/* Recent Transactions */}
      <div>
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-lg font-medium text-gray-900">Recent Transactions</h2>
          <button
            onClick={() => navigate('/transactions')}
            className="text-primary-600 hover:text-primary-700 text-sm font-medium"
          >
            View all →
          </button>
        </div>
        
        <TransactionTable
          transactions={recentTransactions}
          loading={false}
          onRowClick={handleTransactionClick}
        />
      </div>
    </div>
  );
};

export default Dashboard;