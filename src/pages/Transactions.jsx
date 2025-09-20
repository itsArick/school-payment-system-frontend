// src/pages/Transactions.jsx (FIXED auto-refresh interference)
import React, { useState, useEffect, useMemo } from 'react';
import { useLocation, useSearchParams } from 'react-router-dom';
import api from '../utils/api';
import LoadingSpinner from '../components/LoadingSpinner';
import { debounce } from '../utils/helpers';
import { 
  Search, 
  Filter, 
  Download, 
  RefreshCw,
  X,
  ChevronLeft,
  ChevronRight,
  CheckCircle
} from 'lucide-react';

const Transactions = () => {
  const location = useLocation();
  const [searchParams, setSearchParams] = useSearchParams();
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Initialize filters from URL parameters
  const [filters, setFilters] = useState({
    status: searchParams.get('status') || '',
    school_id: searchParams.get('school_id') || '',
    search: searchParams.get('search') || ''
  });
  
  // Initialize pagination from URL parameters
  const [pagination, setPagination] = useState({
    current_page: parseInt(searchParams.get('page')) || 1,
    total_pages: 0,
    total_count: 0,
    limit: parseInt(searchParams.get('limit')) || 10
  });
  
  // Initialize sorting from URL parameters
  const [sorting, setSorting] = useState({
    field: searchParams.get('sort') || 'payment_time',
    order: searchParams.get('order') || 'desc'
  });
  
  const [showFilters, setShowFilters] = useState(false);
  const [highlightedOrderId, setHighlightedOrderId] = useState(null);
  const [showMessage, setShowMessage] = useState('');
  const [autoRefreshInterval, setAutoRefreshInterval] = useState(null);
  const [shouldAutoRefresh, setShouldAutoRefresh] = useState(false); // NEW: Control auto-refresh

  // Schools for filter dropdown
  const [schools] = useState([
    { id: '65b0e6293e9f76a9694d84b4', name: 'Delhi Public School' },
    { id: '65b0e6293e9f76a9694d84b5', name: 'Ryan International' },
    { id: '65b0e6293e9f76a9694d84b6', name: 'DAV Public School' },
    { id: '65b0e6293e9f76a9694d84b7', name: 'Kendriya Vidyalaya' }
  ]);

  const statusOptions = [
    { value: '', label: 'All Status' },
    { value: 'success', label: 'Success' },
    { value: 'pending', label: 'Pending' },
    { value: 'failed', label: 'Failed' }
  ];

  // Update URL parameters whenever state changes
  const updateURL = (newFilters, newPagination, newSorting) => {
    const params = new URLSearchParams();
    
    // Add filters to URL
    if (newFilters.status) params.set('status', newFilters.status);
    if (newFilters.school_id) params.set('school_id', newFilters.school_id);
    if (newFilters.search) params.set('search', newFilters.search);
    
    // Add pagination to URL
    if (newPagination.current_page > 1) params.set('page', newPagination.current_page.toString());
    if (newPagination.limit !== 10) params.set('limit', newPagination.limit.toString());
    
    // Add sorting to URL
    if (newSorting.field !== 'payment_time') params.set('sort', newSorting.field);
    if (newSorting.order !== 'desc') params.set('order', newSorting.order);
    
    setSearchParams(params, { replace: true });
  };

  // Handle redirected messages and highlighting
  useEffect(() => {
    if (location.state?.showMessage) {
      setShowMessage(location.state.showMessage);
      setTimeout(() => setShowMessage(''), 5000);
    }
    
    if (location.state?.highlightOrderId) {
      setHighlightedOrderId(location.state.highlightOrderId);
      setShouldAutoRefresh(true); // Enable auto-refresh for highlighted transaction
      startAutoRefresh();
      
      setTimeout(() => {
        setHighlightedOrderId(null);
        setShouldAutoRefresh(false); // Disable auto-refresh
        stopAutoRefresh();
      }, 30000);
    }

    // Clear location state
    if (location.state) {
      window.history.replaceState({}, document.title);
    }
  }, [location]);

  // FIXED: Only start auto-refresh when needed
  const startAutoRefresh = () => {
    if (autoRefreshInterval) {
      clearInterval(autoRefreshInterval);
    }
    
    if (!shouldAutoRefresh) return; // Don't auto-refresh unless needed
    
    const interval = setInterval(() => {
      fetchTransactions(true); // Silent refresh
    }, 5000);
    
    setAutoRefreshInterval(interval);
  };

  const stopAutoRefresh = () => {
    if (autoRefreshInterval) {
      clearInterval(autoRefreshInterval);
      setAutoRefreshInterval(null);
    }
  };

  // FIXED: Don't auto-refresh when filters change
  useEffect(() => {
    if (!shouldAutoRefresh) {
      fetchTransactions();
    }
    return () => {
      if (autoRefreshInterval && !shouldAutoRefresh) {
        clearInterval(autoRefreshInterval);
      }
    };
  }, [pagination.current_page, pagination.limit, sorting, filters]);

  // FIXED: Better debounced search that doesn't interfere with auto-refresh
  const debouncedFetchTransactions = useMemo(
    () => debounce(() => {
      const newPagination = { ...pagination, current_page: 1 };
      setPagination(newPagination);
      updateURL(filters, newPagination, sorting);
      
      // Stop auto-refresh during search to avoid conflicts
      if (autoRefreshInterval) {
        stopAutoRefresh();
        setShouldAutoRefresh(false);
      }
    }, 500),
    [filters, pagination.limit, sorting]
  );

  useEffect(() => {
    if (filters.search !== '') {
      debouncedFetchTransactions();
    }
  }, [filters.search, debouncedFetchTransactions]);

  const fetchTransactions = async (silent = false) => {
    try {
      if (!silent) setLoading(true);
      
      const params = new URLSearchParams({
        page: pagination.current_page.toString(),
        limit: pagination.limit.toString(),
        sort: sorting.field,
        order: sorting.order
      });

      if (filters.status) params.append('status', filters.status);
      if (filters.school_id) params.append('school_id', filters.school_id);

      const response = await api.get(`/transactions?${params.toString()}`);
      
      if (response.data.success) {
        setTransactions(response.data.data.transactions);
        setPagination(prev => ({
          ...prev,
          ...response.data.data.pagination
        }));
      }
    } catch (error) {
      console.error('Fetch transactions error:', error);
    } finally {
      if (!silent) setLoading(false);
    }
  };

  // FIXED: Stop auto-refresh when filters change
  const handleFilterChange = (key, value) => {
    const newFilters = { ...filters, [key]: value };
    const newPagination = { ...pagination, current_page: 1 };
    
    setFilters(newFilters);
    setPagination(newPagination);
    updateURL(newFilters, newPagination, sorting);
    
    // Stop auto-refresh when user applies filters
    if (autoRefreshInterval) {
      stopAutoRefresh();
      setShouldAutoRefresh(false);
    }
  };

  const handleSort = (field, order) => {
    const newSorting = { field, order };
    setSorting(newSorting);
    updateURL(filters, pagination, newSorting);
    
    // Stop auto-refresh when user sorts
    if (autoRefreshInterval) {
      stopAutoRefresh();
      setShouldAutoRefresh(false);
    }
  };

  const handlePageChange = (page) => {
    const newPagination = { ...pagination, current_page: page };
    setPagination(newPagination);
    updateURL(filters, newPagination, sorting);
  };

  const clearFilters = () => {
    const newFilters = { status: '', school_id: '', search: '' };
    const newPagination = { ...pagination, current_page: 1 };
    
    setFilters(newFilters);
    setPagination(newPagination);
    updateURL(newFilters, newPagination, sorting);
    
    // Stop auto-refresh when clearing filters
    if (autoRefreshInterval) {
      stopAutoRefresh();
      setShouldAutoRefresh(false);
    }
  };

  const exportTransactions = async () => {
    try {
      alert('Export functionality would be implemented here');
    } catch (error) {
      console.error('Export error:', error);
    }
  };

  const filteredTransactions = useMemo(() => {
    if (!filters.search) return transactions;
    
    return transactions.filter(transaction =>
      transaction.custom_order_id?.toLowerCase().includes(filters.search.toLowerCase()) ||
      transaction.student_name?.toLowerCase().includes(filters.search.toLowerCase())
    );
  }, [transactions, filters.search]);

  return (
    <div className="space-y-6">
      {/* Success Message */}
      {showMessage && (
        <div className="bg-green-50 border border-green-200 rounded-lg p-4 dark:bg-green-900 dark:border-green-700">
          <div className="flex items-center">
            <CheckCircle className="h-5 w-5 text-green-600 dark:text-green-400 mr-3" />
            <div>
              <p className="text-sm font-medium text-green-800 dark:text-green-200">{showMessage}</p>
              {shouldAutoRefresh && autoRefreshInterval && (
                <p className="text-xs text-green-600 dark:text-green-300 mt-1">
                  Auto-refreshing to show latest status...
                </p>
              )}
            </div>
            <button
              onClick={() => setShowMessage('')}
              className="ml-auto text-green-400 hover:text-green-600 dark:text-green-300 dark:hover:text-green-100"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}

      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Transactions</h1>
          <p className="text-gray-600 dark:text-gray-400">
            {pagination.total_count} total transactions
            {shouldAutoRefresh && autoRefreshInterval && (
              <span className="ml-2 inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200">
                <RefreshCw className="h-3 w-3 mr-1 animate-spin" />
                Auto-updating
              </span>
            )}
          </p>
        </div>
        
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => setShowFilters(!showFilters)}
            className="btn-secondary flex items-center space-x-2"
          >
            <Filter className="h-4 w-4" />
            <span>Filters</span>
          </button>
          
          <button
            onClick={exportTransactions}
            className="btn-secondary flex items-center space-x-2"
          >
            <Download className="h-4 w-4" />
            <span>Export</span>
          </button>
          
          <button
            onClick={() => fetchTransactions()}
            disabled={loading}
            className="btn-primary flex items-center space-x-2"
          >
            <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
            <span>Refresh</span>
          </button>
        </div>
      </div>

      {/* Filters Panel */}
      {showFilters && (
        <div className="card dark:bg-gray-800 dark:border-gray-700">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-lg font-medium text-gray-900 dark:text-white">Filters</h3>
            <button
              onClick={() => setShowFilters(false)}
              className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-200"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* Search */}
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Search
              </label>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search by Order ID or Student name"
                  className="pl-10 pr-4 py-2 w-full border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 dark:bg-gray-700 dark:text-white"
                  value={filters.search}
                  onChange={(e) => handleFilterChange('search', e.target.value)}
                />
              </div>
            </div>

            {/* Status Filter */}
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Status
              </label>
              <select
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 dark:bg-gray-700 dark:text-white"
                value={filters.status}
                onChange={(e) => handleFilterChange('status', e.target.value)}
              >
                {statusOptions.map(option => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>

            {/* School Filter */}
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                School
              </label>
              <select
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 dark:bg-gray-700 dark:text-white"
                value={filters.school_id}
                onChange={(e) => handleFilterChange('school_id', e.target.value)}
              >
                <option value="">All Schools</option>
                {schools.map(school => (
                  <option key={school.id} value={school.id}>
                    {school.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="flex justify-end mt-4">
            <button
              onClick={clearFilters}
              className="btn-secondary"
            >
              Clear Filters
            </button>
          </div>
        </div>
      )}

      {/* Transactions Table */}
      <div className="card dark:bg-gray-800 dark:border-gray-700 overflow-hidden p-0">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
            <thead className="bg-gray-50 dark:bg-gray-700">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider cursor-pointer hover:bg-gray-100 dark:hover:bg-gray-600"
                    onClick={() => handleSort('custom_order_id', sorting.field === 'custom_order_id' && sorting.order === 'asc' ? 'desc' : 'asc')}>
                  <div className="flex items-center space-x-1">
                    <span>Order ID</span>
                    {sorting.field === 'custom_order_id' && (
                      <span>{sorting.order === 'asc' ? '↑' : '↓'}</span>
                    )}
                  </div>
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Student</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider cursor-pointer hover:bg-gray-100 dark:hover:bg-gray-600"
                    onClick={() => handleSort('order_amount', sorting.field === 'order_amount' && sorting.order === 'asc' ? 'desc' : 'asc')}>
                  <div className="flex items-center space-x-1">
                    <span>Amount</span>
                    {sorting.field === 'order_amount' && (
                      <span>{sorting.order === 'asc' ? '↑' : '↓'}</span>
                    )}
                  </div>
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Gateway</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider cursor-pointer hover:bg-gray-100 dark:hover:bg-gray-600"
                    onClick={() => handleSort('status', sorting.field === 'status' && sorting.order === 'asc' ? 'desc' : 'asc')}>
                  <div className="flex items-center space-x-1">
                    <span>Status</span>
                    {sorting.field === 'status' && (
                      <span>{sorting.order === 'asc' ? '↑' : '↓'}</span>
                    )}
                  </div>
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider cursor-pointer hover:bg-gray-100 dark:hover:bg-gray-600"
                    onClick={() => handleSort('payment_time', sorting.field === 'payment_time' && sorting.order === 'asc' ? 'desc' : 'asc')}>
                  <div className="flex items-center space-x-1">
                    <span>Date</span>
                    {sorting.field === 'payment_time' && (
                      <span>{sorting.order === 'asc' ? '↑' : '↓'}</span>
                    )}
                  </div>
                </th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
              {loading ? (
                <tr>
                  <td colSpan="7" className="px-6 py-12 text-center">
                    <LoadingSpinner size="large" />
                  </td>
                </tr>
              ) : filteredTransactions.length === 0 ? (
                <tr>
                  <td colSpan="7" className="px-6 py-12 text-center text-gray-500 dark:text-gray-400">
                    No transactions found
                  </td>
                </tr>
              ) : (
                filteredTransactions.map((transaction, index) => {
                  const isHighlighted = highlightedOrderId === transaction.custom_order_id;
                  return (
                    <tr
                      key={transaction.collect_id || index}
                      className={`hover:bg-gray-50 dark:hover:bg-gray-700 cursor-pointer transform transition-all duration-150 ${
                        isHighlighted 
                          ? 'bg-yellow-50 dark:bg-yellow-900 border-l-4 border-yellow-400 shadow-md scale-[1.01]' 
                          : ''
                      }`}
                    >
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className={`text-sm font-medium ${isHighlighted ? 'text-yellow-800 dark:text-yellow-200' : 'text-gray-900 dark:text-white'}`}>
                          {transaction.custom_order_id}
                          {isHighlighted && (
                            <span className="ml-2 inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-yellow-200 text-yellow-800 dark:bg-yellow-800 dark:text-yellow-200">
                              <CheckCircle className="h-3 w-3 mr-1" />
                              Recently Updated
                            </span>
                          )}
                        </div>
                        <div className="text-sm text-gray-500 dark:text-gray-400">
                          ID: {transaction.collect_id?.toString().slice(-8)}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm font-medium text-gray-900 dark:text-white">
                          {transaction.student_name || 'N/A'}
                        </div>
                        <div className="text-sm text-gray-500 dark:text-gray-400">
                          School: {transaction.school_id?.toString().slice(-8)}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm font-medium text-gray-900 dark:text-white">
                          ₹{transaction.order_amount?.toLocaleString()}
                        </div>
                        {transaction.transaction_amount !== transaction.order_amount && (
                          <div className="text-sm text-gray-500 dark:text-gray-400">
                            Txn: ₹{transaction.transaction_amount?.toLocaleString()}
                          </div>
                        )}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-900 dark:text-white">{transaction.gateway}</div>
                        <div className="text-sm text-gray-500 dark:text-gray-400">{transaction.payment_mode}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                          transaction.status === 'success' ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200' :
                          transaction.status === 'pending' ? 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200' :
                          'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200'
                        }`}>
                          {transaction.status?.charAt(0).toUpperCase() + transaction.status?.slice(1)}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">
                        {new Date(transaction.payment_time).toLocaleDateString()}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                        <button className="text-primary-600 hover:text-primary-900 dark:text-primary-400 dark:hover:text-primary-300 transition-colors">
                          View
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Pagination */}
      {!loading && pagination.total_pages > 1 && (
        <div className="card dark:bg-gray-800 dark:border-gray-700">
          <div className="flex flex-col sm:flex-row justify-between items-center gap-4">
            <div className="text-sm text-gray-700 dark:text-gray-300">
              Showing {((pagination.current_page - 1) * pagination.limit) + 1} to{' '}
              {Math.min(pagination.current_page * pagination.limit, pagination.total_count)} of{' '}
              {pagination.total_count} results
            </div>
            
            <div className="flex items-center space-x-2">
              <button
                onClick={() => handlePageChange(pagination.current_page - 1)}
                disabled={!pagination.has_prev}
                className="p-2 rounded-lg border border-gray-300 dark:border-gray-600 disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-300"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              
              <div className="flex items-center space-x-1">
                {Array.from({ length: Math.min(5, pagination.total_pages) }, (_, i) => {
                  const pageNum = i + 1;
                  const isActive = pageNum === pagination.current_page;
                  
                  return (
                    <button
                      key={pageNum}
                      onClick={() => handlePageChange(pageNum)}
                      className={`px-3 py-1 rounded-lg text-sm font-medium ${
                        isActive
                          ? 'bg-primary-600 text-white'
                          : 'text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700'
                      }`}
                    >
                      {pageNum}
                    </button>
                  );
                })}
              </div>
              
              <button
                onClick={() => handlePageChange(pagination.current_page + 1)}
                disabled={!pagination.has_next}
                className="p-2 rounded-lg border border-gray-300 dark:border-gray-600 disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-300"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Transactions;