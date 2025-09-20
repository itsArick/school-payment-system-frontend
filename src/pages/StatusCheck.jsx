import React, { useState } from 'react';
import api from '../utils/api';
import LoadingSpinner from '../components/LoadingSpinner';
import StatusBadge from '../components/StatusBadge';
import { formatCurrency, formatDate } from '../utils/helpers';
import { Search, RefreshCw } from 'lucide-react';

const StatusCheck = () => {
  const [orderId, setOrderId] = useState('');
  const [transactionStatus, setTransactionStatus] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSearch = async (e) => {
    e.preventDefault();
    if (!orderId.trim()) return;

    setLoading(true);
    setError('');
    setTransactionStatus(null);

    try {
      const response = await api.get(`/transaction-status/${orderId.trim()}`);
      
      if (response.data.success) {
        setTransactionStatus(response.data.data);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Transaction not found');
    } finally {
      setLoading(false);
    }
  };

  const handleRefresh = () => {
    if (orderId && transactionStatus) {
      handleSearch({ preventDefault: () => {} });
    }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div className="text-center">
        <h1 className="text-2xl font-bold text-gray-900">Transaction Status Check</h1>
        <p className="text-gray-600 mt-2">
          Enter your order ID to check the current transaction status
        </p>
      </div>

      {/* Search Form */}
      <div className="card">
        <form onSubmit={handleSearch} className="space-y-4">
          <div>
            <label htmlFor="orderId" className="block text-sm font-medium text-gray-700">
              Order ID
            </label>
            <div className="mt-1 relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
              <input
                type="text"
                id="orderId"
                placeholder="Enter Order ID (e.g., ORD_1234567890)"
                className="pl-10 pr-4 py-3 w-full border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                value={orderId}
                onChange={(e) => setOrderId(e.target.value)}
              />
            </div>
          </div>

          <div className="flex space-x-3">
            <button
              type="submit"
              disabled={loading || !orderId.trim()}
              className="flex-1 btn-primary flex items-center justify-center space-x-2"
            >
              {loading ? (
                <LoadingSpinner size="small" />
              ) : (
                <Search className="h-4 w-4" />
              )}
              <span>Check Status</span>
            </button>

            {transactionStatus && (
              <button
                type="button"
                onClick={handleRefresh}
                disabled={loading}
                className="btn-secondary flex items-center space-x-2"
              >
                <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
                <span>Refresh</span>
              </button>
            )}
          </div>
        </form>
      </div>

      {/* Error Message */}
      {error && (
        <div className="bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded-lg">
          {error}
        </div>
      )}

      {/* Transaction Status Result */}
      {transactionStatus && (
        <div className="card">
          <div className="border-b border-gray-200 pb-4 mb-4">
            <h3 className="text-lg font-medium text-gray-900">Transaction Details</h3>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-3">
              <div>
                <dt className="text-sm font-medium text-gray-500">Order ID</dt>
                <dd className="mt-1 text-sm text-gray-900 font-mono">
                  {transactionStatus.custom_order_id}
                </dd>
              </div>
              
              <div>
                <dt className="text-sm font-medium text-gray-500">Collection ID</dt>
                <dd className="mt-1 text-sm text-gray-900 font-mono">
                  {transactionStatus.collect_id}
                </dd>
              </div>
              
              <div>
                <dt className="text-sm font-medium text-gray-500">Status</dt>
                <dd className="mt-1">
                  <StatusBadge status={transactionStatus.status} />
                </dd>
              </div>
            </div>
            
            <div className="space-y-3">
              <div>
                <dt className="text-sm font-medium text-gray-500">Order Amount</dt>
                <dd className="mt-1 text-sm text-gray-900 font-semibold">
                  {formatCurrency(transactionStatus.order_amount)}
                </dd>
              </div>
              
              <div>
                <dt className="text-sm font-medium text-gray-500">Transaction Amount</dt>
                <dd className="mt-1 text-sm text-gray-900">
                  {formatCurrency(transactionStatus.transaction_amount)}
                </dd>
              </div>
              
              <div>
                <dt className="text-sm font-medium text-gray-500">Payment Time</dt>
                <dd className="mt-1 text-sm text-gray-900">
                  {formatDate(transactionStatus.payment_time)}
                </dd>
              </div>
            </div>
          </div>

          {transactionStatus.payment_mode && (
            <div className="mt-6 pt-4 border-t border-gray-200">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <dt className="text-sm font-medium text-gray-500">Payment Mode</dt>
                  <dd className="mt-1 text-sm text-gray-900 capitalize">
                    {transactionStatus.payment_mode}
                  </dd>
                </div>
                
                {transactionStatus.bank_reference && (
                  <div>
                    <dt className="text-sm font-medium text-gray-500">Bank Reference</dt>
                    <dd className="mt-1 text-sm text-gray-900 font-mono">
                      {transactionStatus.bank_reference}
                    </dd>
                  </div>
                )}
              </div>
              
              {transactionStatus.payment_message && (
                <div className="mt-3">
                  <dt className="text-sm font-medium text-gray-500">Payment Message</dt>
                  <dd className="mt-1 text-sm text-gray-900">
                    {transactionStatus.payment_message}
                  </dd>
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default StatusCheck;
