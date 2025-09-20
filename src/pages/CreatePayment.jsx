// src/pages/CreatePayment.jsx (FINAL VERSION with auto-redirect)
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../utils/api';
import LoadingSpinner from '../components/LoadingSpinner';
import { CreditCard, User, Mail, Hash, DollarSign, ExternalLink, CheckCircle, Clock } from 'lucide-react';

const CreatePayment = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    student_info: {
      name: '',
      id: '',
      email: ''
    },
    amount: '',
    gateway_name: 'Edviron'
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [paymentResult, setPaymentResult] = useState(null);
  const [paymentWindow, setPaymentWindow] = useState(null);
  const [checkingStatus, setCheckingStatus] = useState(false);
  const [statusCheckInterval, setStatusCheckInterval] = useState(null);

  // Listen for payment completion messages
  useEffect(() => {
    const handleMessage = (event) => {
      const allowedOrigins = [
        'https://payments-test.cashfree.com',
        'https://payments.cashfree.com',
        'https://dev-vanilla.edviron.com',
        window.location.origin
      ];

      if (allowedOrigins.some(origin => event.origin.includes(origin.replace('https://', '').replace('http://', '')))) {
        if (event.data.type === 'PAYMENT_COMPLETE' || event.data.type === 'PAYMENT_SUCCESS' || event.data.type === 'PAYMENT_FAILED' || event.data.status) {
          console.log('Payment completion message received:', event.data);
          handlePaymentCompletion();
        }
      }
    };

    window.addEventListener('message', handleMessage);
    return () => {
      window.removeEventListener('message', handleMessage);
      if (statusCheckInterval) {
        clearInterval(statusCheckInterval);
      }
    };
  }, [statusCheckInterval]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    
    if (name.startsWith('student_info.')) {
      const field = name.split('.')[1];
      setFormData(prev => ({
        ...prev,
        student_info: {
          ...prev.student_info,
          [field]: value
        }
      }));
    } else {
      setFormData(prev => ({
        ...prev,
        [name]: value
      }));
    }
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      if (!formData.student_info.name || !formData.student_info.id || 
          !formData.student_info.email || !formData.amount) {
        throw new Error('Please fill in all fields');
      }

      if (parseFloat(formData.amount) <= 0) {
        throw new Error('Amount must be greater than 0');
      }

      const response = await api.post('/create-payment', {
        ...formData,
        amount: parseFloat(formData.amount)
      });

      if (response.data.success) {
        setPaymentResult(response.data.data);
      }
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Failed to create payment');
    } finally {
      setLoading(false);
    }
  };

  const handlePayNow = () => {
    if (paymentResult?.payment_url) {
      // Open payment in new window
      const newWindow = window.open(
        paymentResult.payment_url, 
        'payment_window',
        'width=800,height=600,scrollbars=yes,resizable=yes'
      );
      
      setPaymentWindow(newWindow);
      setCheckingStatus(true);
      
      // Start monitoring payment status
      startStatusMonitoring();
      
      // Monitor if window is closed manually
      const windowCheckInterval = setInterval(() => {
        if (newWindow.closed) {
          clearInterval(windowCheckInterval);
          handlePaymentCompletion();
        }
      }, 1000);
    }
  };

  const startStatusMonitoring = () => {
    // Check payment status every 3 seconds
    const interval = setInterval(async () => {
      try {
        const response = await api.get(`/transaction-status/${paymentResult.order_id}`);
        
        if (response.data.success) {
          const status = response.data.data.status;
          
          // If status changed from pending, payment is complete
          if (status !== 'pending') {
            console.log('Payment status updated:', status);
            clearInterval(interval);
            handlePaymentCompletion(status);
          }
        }
      } catch (error) {
        console.error('Error checking payment status:', error);
      }
    }, 3000);

    setStatusCheckInterval(interval);
    
    // Stop monitoring after 10 minutes
    setTimeout(() => {
      clearInterval(interval);
      setCheckingStatus(false);
    }, 600000);
  };

  const handlePaymentCompletion = (finalStatus = null) => {
    // Close payment window if still open
    if (paymentWindow && !paymentWindow.closed) {
      paymentWindow.close();
    }
    
    // Clear intervals
    if (statusCheckInterval) {
      clearInterval(statusCheckInterval);
    }
    
    setCheckingStatus(false);
    
    // Determine message based on status
    let message = 'Payment completed. Check the transaction status below.';
    if (finalStatus) {
      if (finalStatus === 'success') {
        message = 'Payment successful! Transaction completed successfully.';
      } else if (finalStatus === 'failed') {
        message = 'Payment failed. Please check the transaction details.';
      }
    }
    
    // Show completion message and redirect
    setTimeout(() => {
      navigate('/transactions', {
        state: { 
          showMessage: message,
          highlightOrderId: paymentResult?.order_id
        }
      });
    }, 1500);
  };

  const handleViewTransactions = () => {
    navigate('/transactions', {
      state: { 
        highlightOrderId: paymentResult?.order_id
      }
    });
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Create Payment</h1>
        <p className="text-gray-600 dark:text-gray-400 mt-2">
          Generate a payment link using Edviron payment gateway
        </p>
      </div>

      {!paymentResult ? (
        // Payment Form
        <div className="card">
          <form onSubmit={handleSubmit} className="space-y-6">
            {error && (
              <div className="bg-red-50 dark:bg-red-900 border border-red-200 dark:border-red-700 text-red-600 dark:text-red-200 px-4 py-3 rounded-lg">
                {error}
              </div>
            )}

            {/* Student Information */}
            <div className="border-b border-gray-200 dark:border-gray-700 pb-6">
              <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-4 flex items-center">
                <User className="h-5 w-5 mr-2" />
                Student Information
              </h3>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Student Name *
                  </label>
                  <input
                    type="text"
                    name="student_info.name"
                    placeholder="Enter student name"
                    className="input-field"
                    value={formData.student_info.name}
                    onChange={handleChange}
                    required
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Student ID *
                  </label>
                  <div className="relative">
                    <Hash className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                    <input
                      type="text"
                      name="student_info.id"
                      placeholder="STU001"
                      className="pl-10 pr-4 py-2 input-field"
                      value={formData.student_info.id}
                      onChange={handleChange}
                      required
                    />
                  </div>
                </div>
              </div>
              
              <div className="mt-4">
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Student Email *
                </label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                  <input
                    type="email"
                    name="student_info.email"
                    placeholder="student@school.com"
                    className="pl-10 pr-4 py-2 input-field"
                    value={formData.student_info.email}
                    onChange={handleChange}
                    required
                  />
                </div>
              </div>
            </div>

            {/* Payment Details */}
            <div>
              <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-4 flex items-center">
                <CreditCard className="h-5 w-5 mr-2" />
                Payment Details
              </h3>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Amount (INR) *
                  </label>
                  <div className="relative">
                    <DollarSign className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                    <input
                      type="number"
                      name="amount"
                      placeholder="2500"
                      min="1"
                      step="0.01"
                      className="pl-10 pr-4 py-2 input-field"
                      value={formData.amount}
                      onChange={handleChange}
                      required
                    />
                  </div>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Payment Gateway
                  </label>
                  <select
                    name="gateway_name"
                    className="select-field"
                    value={formData.gateway_name}
                    onChange={handleChange}
                  >
                    <option value="Edviron">Edviron (Recommended)</option>
                    <option value="PhonePe">PhonePe</option>
                    <option value="Razorpay">Razorpay</option>
                    <option value="Paytm">Paytm</option>
                  </select>
                </div>
              </div>
            </div>

            <div className="pt-4">
              <button
                type="submit"
                disabled={loading}
                className="w-full btn-primary flex items-center justify-center space-x-2"
              >
                {loading ? (
                  <LoadingSpinner size="small" />
                ) : (
                  <CreditCard className="h-4 w-4" />
                )}
                <span>{loading ? 'Creating Payment...' : 'Create Payment Link'}</span>
              </button>
            </div>
          </form>
        </div>
      ) : (
        // Payment Success Result with Auto-redirect
        <div className="card">
          {checkingStatus && (
            <div className="bg-blue-50 dark:bg-blue-900 border border-blue-200 dark:border-blue-700 rounded-lg p-4 mb-6">
              <div className="flex items-center">
                <Clock className="h-5 w-5 text-blue-600 dark:text-blue-400 mr-3 animate-spin" />
                <div>
                  <p className="text-sm font-medium text-blue-800 dark:text-blue-200">Processing Payment...</p>
                  <p className="text-xs text-blue-600 dark:text-blue-300">
                    Monitoring payment status. You'll be redirected automatically once completed.
                  </p>
                </div>
              </div>
            </div>
          )}

          <div className="text-center mb-6">
            <div className="mx-auto flex items-center justify-center h-12 w-12 rounded-full bg-green-100 dark:bg-green-900 mb-4">
              <CheckCircle className="h-6 w-6 text-green-600 dark:text-green-400" />
            </div>
            <h3 className="text-lg font-medium text-gray-900 dark:text-white">Payment Link Created Successfully!</h3>
            <p className="text-gray-600 dark:text-gray-400 mt-2">
              Your payment link has been generated using {formData.gateway_name} gateway
            </p>
            {checkingStatus && (
              <p className="text-sm text-blue-600 dark:text-blue-400 mt-2">
                Complete your payment in the popup window. You'll be redirected automatically.
              </p>
            )}
          </div>

          <div className="bg-gray-50 dark:bg-gray-700 rounded-lg p-4 space-y-3">
            <div className="flex justify-between items-center">
              <span className="text-sm font-medium text-gray-500 dark:text-gray-400">Order ID:</span>
              <span className="text-sm text-gray-900 dark:text-white font-mono">{paymentResult.order_id}</span>
            </div>
            
            <div className="flex justify-between items-center">
              <span className="text-sm font-medium text-gray-500 dark:text-gray-400">Amount:</span>
              <span className="text-sm text-gray-900 dark:text-white font-semibold">
                ₹{paymentResult.amount?.toLocaleString()}
              </span>
            </div>
            
            <div className="flex justify-between items-center">
              <span className="text-sm font-medium text-gray-500 dark:text-gray-400">Student:</span>
              <span className="text-sm text-gray-900 dark:text-white">{paymentResult.student_info?.name}</span>
            </div>
            
            {paymentResult.edviron_collect_id && (
              <div className="flex justify-between items-center">
                <span className="text-sm font-medium text-gray-500 dark:text-gray-400">Edviron ID:</span>
                <span className="text-sm text-gray-900 dark:text-white font-mono">{paymentResult.edviron_collect_id}</span>
              </div>
            )}
          </div>

          <div className="flex space-x-3 mt-6">
            <button
              onClick={handlePayNow}
              disabled={checkingStatus}
              className="flex-1 btn-primary flex items-center justify-center space-x-2"
            >
              <ExternalLink className="h-4 w-4" />
              <span>{checkingStatus ? 'Payment Window Open' : 'Pay Now'}</span>
            </button>
            
            <button
              onClick={handleViewTransactions}
              className="flex-1 btn-secondary"
            >
              View Transactions
            </button>
          </div>

          <div className="mt-4 text-center">
            <button
              onClick={() => {
                setPaymentResult(null);
                setFormData({
                  student_info: { name: '', id: '', email: '' },
                  amount: '',
                  gateway_name: 'Edviron'
                });
                setCheckingStatus(false);
              }}
              className="text-primary-600 hover:text-primary-700 dark:text-primary-400 dark:hover:text-primary-300 text-sm font-medium"
              disabled={checkingStatus}
            >
              Create Another Payment
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default CreatePayment;