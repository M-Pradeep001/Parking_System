import React, { useState, useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import axios from 'axios';

// Add axios interceptor for 401 handling
axios.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && error.response.status === 401) {
      console.error('401 Unauthorized - token expired');
      localStorage.removeItem('token');
      localStorage.removeItem('userType');
      localStorage.removeItem('userId');
      localStorage.removeItem('residentId');
      window.location.href = '/';
    }
    return Promise.reject(error);
  }
);
import './App.css';

// Import UI components
import { Button } from './components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './components/ui/card';
import { Input } from './components/ui/input';
import { Label } from './components/ui/label';
import { Badge } from './components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './components/ui/tabs';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from './components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './components/ui/select';
import { toast } from 'sonner';
import { Toaster } from './components/ui/sonner';

// Import Enhanced Components
import EnhancedParkingGrid from './components/EnhancedParkingGrid';
import EnhancedVehicleAssignmentDialog from './components/EnhancedVehicleAssignmentDialog';
import EnhancedDashboardStats from './components/EnhancedDashboardStats';
import { getVehicleTypeConfig } from './config/vehicleTypes';

// Icons
import { Car, Users, MapPin, BarChart3, LogOut, Shield, User, Plus, Search, CreditCard, Receipt, IndianRupee, CheckCircle, XCircle, Clock } from 'lucide-react';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

// Auth Context
const AuthContext = React.createContext();

const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('token');
    const userType = localStorage.getItem('userType');
    const userId = localStorage.getItem('userId');
    const residentId = localStorage.getItem('residentId');
    if (token && userType && userId) {
      setUser({ token, userType, userId, residentId });
    }
    setLoading(false);
  }, []);

  const login = (token, userType, userId, residentId = null) => {
    localStorage.setItem('token', token);
    localStorage.setItem('userType', userType);
    localStorage.setItem('userId', userId);
    if (residentId) {
      localStorage.setItem('residentId', residentId);
    }
    setUser({ token, userType, userId, residentId });
  };

  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('userType');
    localStorage.removeItem('userId');
    localStorage.removeItem('residentId');
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, login, logout, loading }}>
      {children}
    </AuthContext.Provider>
  );
};

const useAuth = () => {
  const context = React.useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

// Login Component
const LoginPage = () => {
  const [activeTab, setActiveTab] = useState('admin');
  const [loading, setLoading] = useState(false);
  const [showSignup, setShowSignup] = useState(false);
  const { login } = useAuth();

  const handleAdminLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    const formData = new FormData(e.target);
    const username = formData.get('username');
    const password = formData.get('password');

    try {
      const response = await axios.post(`${API}/auth/admin/login`, {
        username,
        password
      });
      const { access_token, user_type, user_id } = response.data;
      login(access_token, user_type, user_id);
      toast.success('Admin login successful!');
    } catch (error) {\n      if (error.response && error.response.status === 401) {\n        console.error(" 401 Unauthorized - clearing session\);\n toast.error(\Session expired. Please login again.\);\n logout();\n return;\n }
      toast.error('Invalid admin credentials');
    } finally {
      setLoading(false);
    }
  };

  const handleResidentLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    const formData = new FormData(e.target);
    const resident_id = formData.get('resident_id');
    const pin = formData.get('pin');

    try {
      const response = await axios.post(`${API}/auth/resident/login`, {
        resident_id,
        pin
      });
      const { access_token, user_type, user_id, resident_id: residentId } = response.data;
      login(access_token, user_type, user_id, residentId);
      toast.success('Resident login successful!');
    } catch (error) {\n      if (error.response && error.response.status === 401) {\n        console.error(" 401 Unauthorized - clearing session\);\n toast.error(\Session expired. Please login again.\);\n logout();\n return;\n }
      console.error('Resident login error:', error.response?.data || error.message);
      const errorMessage = error.response?.data?.detail || error.response?.data?.message || 'Invalid resident ID or PIN';
      toast.error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const handleResidentSignup = async (e) => {
    e.preventDefault();
    setLoading(true);
    const formData = new FormData(e.target);
    const signupData = {
      name: formData.get('name'),
      floor_no: parseInt(formData.get('floor_no')),
      door_no: formData.get('door_no'),
      contact: formData.get('contact'),
      email: formData.get('email'),
      aadhar: formData.get('aadhar'),
      pin: formData.get('pin')
    };

    try {
      const response = await axios.post(`${API}/auth/resident/signup`, signupData);
      toast.success(`Registration successful! Your Resident ID is: ${response.data.resident_id}`);
      setShowSignup(false);
      setActiveTab('resident');
    } catch (error) {\n      if (error.response && error.response.status === 401) {\n        console.error(" 401 Unauthorized - clearing session\);\n toast.error(\Session expired. Please login again.\);\n logout();\n return;\n }
      toast.error(error.response?.data?.detail || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 flex items-center justify-center p-4">
       {/* Background */}
  <div className="fixed inset-0 z-0">
    <img
      src="/LOGIN.PNG"
      alt="Login Background"
      className="w-full h-full object-cover filter blur-md opacity-99"
    />
    <div className="absolute inset-0 bg-gradient-to-br from-blue-900/30 to-purple-900/30"></div>
  </div>
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-gradient-to-r from-blue-600 to-indigo-600 rounded-2xl mx-auto mb-4 flex items-center justify-center">
            <Car className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">ParkMate</h1>
          <p className="text-gray-600">Smart Parking Management System</p>
        </div>

        <Card className="backdrop-blur-lg bg-white/80 border-0 shadow-xl">
          <CardHeader className="pb-4">
            <CardTitle className="text-xl font-semibold text-center">
              {showSignup ? 'Create Account' : 'Sign In'}
            </CardTitle>
            <CardDescription className="text-center">
              {showSignup ? 'Register as a new resident' : 'Choose your login type'}
            </CardDescription>
          </CardHeader>
          <CardContent>
            {showSignup ? (
              <form onSubmit={handleResidentSignup} className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="name">Full Name</Label>
                    <Input id="name" name="name" required className="mt-1" />
                  </div>
                  <div>
                    <Label htmlFor="contact">Contact</Label>
                    <Input id="contact" name="contact" required className="mt-1" />
                  </div>
                </div>
                <div>
                  <Label htmlFor="email">Email</Label>
                  <Input id="email" name="email" type="email" required className="mt-1" />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="floor_no">Floor No</Label>
                    <Input id="floor_no" name="floor_no" type="number" required className="mt-1" />
                  </div>
                  <div>
                    <Label htmlFor="door_no">Door No</Label>
                    <Input id="door_no" name="door_no" required className="mt-1" />
                  </div>
                </div>
                <div>
                  <Label htmlFor="aadhar">Aadhar Number</Label>
                  <Input id="aadhar" name="aadhar" maxLength="12" required className="mt-1" />
                </div>
                <div>
                  <Label htmlFor="signup-pin">PIN (4 digits)</Label>
                  <Input id="signup-pin" name="pin" type="password" maxLength="4" required className="mt-1" />
                </div>
                <Button type="submit" className="w-full" disabled={loading}>
                  {loading ? 'Creating Account...' : 'Create Account'}
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  className="w-full"
                  onClick={() => setShowSignup(false)}
                >
                  Back to Login
                </Button>
              </form>
            ) : (
              <Tabs value={activeTab} onValueChange={setActiveTab}>
                <TabsList className="grid grid-cols-2 w-full mb-6">
                  <TabsTrigger value="admin" className="flex items-center gap-2">
                    <Shield className="w-4 h-4" />
                    Admin
                  </TabsTrigger>
                  <TabsTrigger value="resident" className="flex items-center gap-2">
                    <User className="w-4 h-4" />
                    Resident
                  </TabsTrigger>
                </TabsList>

                <TabsContent value="admin">
                  <form onSubmit={handleAdminLogin} className="space-y-4">
                    <div>
                      <Label htmlFor="username">Username</Label>
                      <Input 
                        id="username" 
                        name="username" 
                        type="text" 
                        placeholder="Enter username"
                        required 
                        className="mt-1"
                      />
                    </div>
                    <div>
                      <Label htmlFor="admin-password">Password</Label>
                      <Input 
                        id="admin-password" 
                        name="password" 
                        type="password" 
                        placeholder="Enter password"
                        required 
                        className="mt-1"
                      />
                    </div>
                    <Button type="submit" className="w-full" disabled={loading}>
                      {loading ? 'Signing in...' : 'Sign In as Admin'}
                    </Button>
                  </form>
                </TabsContent>

                <TabsContent value="resident">
                  <form onSubmit={handleResidentLogin} className="space-y-4">
                    <div>
                      <Label htmlFor="resident_id">Resident ID</Label>
                      <Input 
                        id="resident_id" 
                        name="resident_id" 
                        type="text" 
                        placeholder="e.g., R123456"
                        required 
                        className="mt-1"
                      />
                    </div>
                    <div>
                      <Label htmlFor="resident-pin">PIN</Label>
                      <Input 
                        id="resident-pin" 
                        name="pin" 
                        type="password" 
                        placeholder="Enter your PIN"
                        required 
                        className="mt-1"
                      />
                    </div>
                    <Button type="submit" className="w-full" disabled={loading}>
                      {loading ? 'Signing in...' : 'Sign In as Resident'}
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      className="w-full"
                      onClick={() => setShowSignup(true)}
                    >
                      New Resident? Create Account
                    </Button>
                  </form>
                </TabsContent>
              </Tabs>
            )}

            {!showSignup && (
              <div className="mt-6 text-sm text-gray-500 text-center">
                <p>Demo Credentials:</p>
                <p><strong>Admin:</strong> username: admin, password: admin123</p>
                <p><strong>Resident:</strong> Resident ID: R001, PIN: 1212</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
};




// Payment Modal Component
const PaymentModal = ({ bill, isOpen, onClose, onPaymentSuccess }) => {
  const [loading, setLoading] = useState(false);
  const [paymentMode, setPaymentMode] = useState('card');
  const { user } = useAuth();

  const axiosConfig = {
    headers: { Authorization: `Bearer ${user.token}` }
  };

  const handlePayment = async () => {
    setLoading(true);
    try {
      const response = await axios.post(`${API}/payments/process`, {
        bill_id: bill.id,
        payment_mode: paymentMode
      }, axiosConfig);

      if (response.data.status === 'success') {
        toast.success('Payment successful!');
        onPaymentSuccess(response.data);
        onClose();
      } else {
        toast.error('Payment failed. Please try again.');
      }
    } catch (error) {\n      if (error.response && error.response.status === 401) {\n        console.error(" 401 Unauthorized - clearing session\);\n toast.error(\Session expired. Please login again.\);\n logout();\n return;\n }
      toast.error('Payment processing failed');
    } finally {
      setLoading(false);
    }
  };

  if (!bill) return null;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <CreditCard className="w-5 h-5" />
            Payment for Bill #{bill.bill_number}
          </DialogTitle>
          <DialogDescription>
            Complete your payment securely
          </DialogDescription>
        </DialogHeader>
        
        <div className="space-y-4">
          <div className="bg-gray-50 p-4 rounded-lg">
            <div className="flex justify-between items-center mb-2">
              <span className="text-sm text-gray-600">Amount:</span>
              <span className="font-semibold">₹{bill.amount}</span>
            </div>
            <div className="flex justify-between items-center mb-2">
              <span className="text-sm text-gray-600">Service Tax:</span>
              <span className="font-semibold">₹{bill.service_tax}</span>
            </div>
            <div className="border-t pt-2">
              <div className="flex justify-between items-center">
                <span className="text-lg font-bold">Total Amount:</span>
                <span className="text-lg font-bold text-green-600">₹{bill.total_amount}</span>
              </div>
            </div>
          </div>

          <div>
            <Label>Payment Mode</Label>
            <Select value={paymentMode} onValueChange={setPaymentMode}>
              <SelectTrigger className="mt-1">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="card">Credit/Debit Card</SelectItem>
                <SelectItem value="upi">UPI</SelectItem>
                <SelectItem value="wallet">Digital Wallet</SelectItem>
                <SelectItem value="cash">Cash</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="bg-blue-50 p-4 rounded-lg">
            <p className="text-sm text-blue-700">
              <strong>Demo Payment:</strong> This is a simulated payment system. 
              Click "Pay Now" to process the mock transaction.
            </p>
          </div>

          <div className="flex gap-3">
            <Button onClick={handlePayment} disabled={loading} className="flex-1">
              {loading ? 'Processing...' : `Pay ₹${bill.total_amount}`}
            </Button>
            <Button variant="outline" onClick={onClose}>
              Cancel
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

// Admin Dashboard Component
const AdminDashboard = () => {
  const [stats, setStats] = useState(null);
  const [slots, setSlots] = useState([]);
  const [residents, setResidents] = useState([]);
  const [vehicles, setVehicles] = useState([]);
  const [bills, setBills] = useState([]);
  const [payments, setPayments] = useState([]);
  const [selectedSlot, setSelectedSlot] = useState(null);
  const [showAssignDialog, setShowAssignDialog] = useState(false);
  const [showAddResident, setShowAddResident] = useState(false);
  const [showAddVehicle, setShowAddVehicle] = useState(false);
  const { user, logout } = useAuth();

  const axiosConfig = {
    headers: { Authorization: `Bearer ${user.token}` }
  };

  useEffect(() => {
    fetchDashboardStats();
    fetchParkingSlots();
    fetchResidents();
    fetchVehicles();
    fetchBills();
    fetchPayments();
  }, []);

  const fetchDashboardStats = async () => {
    try {
      const response = await axios.get(`${API}/dashboard/stats`, axiosConfig);
      setStats(response.data);
    } catch (error) {\n      if (error.response && error.response.status === 401) {\n        console.error(" 401 Unauthorized - clearing session\);\n toast.error(\Session expired. Please login again.\);\n logout();\n return;\n }
      toast.error('Failed to fetch dashboard stats');
    }
  };

  const fetchParkingSlots = async () => {
    try {
      const response = await axios.get(`${API}/parking-slots`, axiosConfig);
      setSlots(response.data);
    } catch (error) {\n      if (error.response && error.response.status === 401) {\n        console.error(" 401 Unauthorized - clearing session\);\n toast.error(\Session expired. Please login again.\);\n logout();\n return;\n }
      toast.error('Failed to fetch parking slots');
    }
  };

  const fetchResidents = async () => {
    try {
      const response = await axios.get(`${API}/residents`, axiosConfig);
      setResidents(response.data);
    } catch (error) {\n      if (error.response && error.response.status === 401) {\n        console.error(" 401 Unauthorized - clearing session\);\n toast.error(\Session expired. Please login again.\);\n logout();\n return;\n }
      toast.error('Failed to fetch residents');
    }
  };

  const fetchVehicles = async () => {
    try {
      const response = await axios.get(`${API}/vehicles`, axiosConfig);
      setVehicles(response.data);
    } catch (error) {\n      if (error.response && error.response.status === 401) {\n        console.error(" 401 Unauthorized - clearing session\);\n toast.error(\Session expired. Please login again.\);\n logout();\n return;\n }
      toast.error('Failed to fetch vehicles');
    }
  };

  const fetchBills = async () => {
    try {
      const response = await axios.get(`${API}/bills`, axiosConfig);
      setBills(response.data);
    } catch (error) {\n      if (error.response && error.response.status === 401) {\n        console.error(" 401 Unauthorized - clearing session\);\n toast.error(\Session expired. Please login again.\);\n logout();\n return;\n }
      toast.error('Failed to fetch bills');
    }
  };

  const fetchPayments = async () => {
    try {
      const response = await axios.get(`${API}/payments`, axiosConfig);
      setPayments(response.data);
    } catch (error) {\n      if (error.response && error.response.status === 401) {\n        console.error(" 401 Unauthorized - clearing session\);\n toast.error(\Session expired. Please login again.\);\n logout();\n return;\n }
      toast.error('Failed to fetch payments');
    }
  };

  const handleSlotClick = (slot) => {
    setSelectedSlot(slot);
    if (slot.status === 'available') {
      setShowAssignDialog(true);
    }
  };

  const handleAssignSlot = async (e) => {
    e.preventDefault();
    const formData = new FormData(e.target);
    const vehicle_id = formData.get('vehicle_id');
    const parking_type = formData.get('parking_type');

    try {
      await axios.post(`${API}/parking-slots/assign`, {
        slot_number: selectedSlot.slot_number,
        vehicle_id,
        parking_type
      }, axiosConfig);
      
      toast.success(`Slot ${selectedSlot.slot_number} assigned successfully!`);
      setShowAssignDialog(false);
      fetchParkingSlots();
      fetchDashboardStats();
    } catch (error) {\n      if (error.response && error.response.status === 401) {\n        console.error(" 401 Unauthorized - clearing session\);\n toast.error(\Session expired. Please login again.\);\n logout();\n return;\n }
      toast.error('Failed to assign slot');
    }
  };

  const handleEnhancedAssignSlot = async (assignmentData) => {
    try {
      if (assignmentData.is_new_vehicle) {
        // First create the new vehicle
        const vehicleResponse = await axios.post(`${API}/vehicles`, assignmentData.vehicle_data, axiosConfig);
        const newVehicle = vehicleResponse.data;
        
        // Then assign the slot with the new vehicle
        await axios.post(`${API}/parking-slots/assign`, {
          slot_number: assignmentData.slot_number,
          vehicle_id: newVehicle.id,
          parking_type: assignmentData.parking_type
        }, axiosConfig);
        
        toast.success(`New vehicle created and slot ${assignmentData.slot_number} assigned successfully!`);
      } else {
        // Assign existing vehicle
        await axios.post(`${API}/parking-slots/assign`, {
          slot_number: assignmentData.slot_number,
          vehicle_id: assignmentData.vehicle_id,
          parking_type: assignmentData.parking_type
        }, axiosConfig);
        
        toast.success(`Slot ${assignmentData.slot_number} assigned successfully!`);
      }
      
      setShowAssignDialog(false);
      fetchParkingSlots();
      fetchDashboardStats();
      fetchVehicles();
    } catch (error) {\n      if (error.response && error.response.status === 401) {\n        console.error(" 401 Unauthorized - clearing session\);\n toast.error(\Session expired. Please login again.\);\n logout();\n return;\n }
      toast.error('Failed to assign slot');
    }
  };

  const handleReleaseVehicle = async () => {
    try {
      // Release the vehicle from the slot (same as unassign but with different messaging)
      await axios.post(`${API}/parking-slots/${selectedSlot.slot_number}/unassign`, {}, axiosConfig);
      toast.success(`Vehicle released from slot ${selectedSlot.slot_number} successfully!`);
      setSelectedSlot(null);
      fetchParkingSlots();
      fetchDashboardStats();
      fetchVehicles();
    } catch (error) {\n      if (error.response && error.response.status === 401) {\n        console.error(" 401 Unauthorized - clearing session\);\n toast.error(\Session expired. Please login again.\);\n logout();\n return;\n }
      toast.error('Failed to release vehicle');
    }
  };

  const handleAddResident = async (e) => {
    e.preventDefault();
    const formData = new FormData(e.target);
    const residentData = {
      resident_id: formData.get('resident_id'),
      name: formData.get('name'),
      floor_no: parseInt(formData.get('floor_no')),
      door_no: formData.get('door_no'),
      contact: formData.get('contact'),
      email: formData.get('email'),
      aadhar: formData.get('aadhar'),
      pin: formData.get('pin')
    };

    try {
      await axios.post(`${API}/residents`, residentData, axiosConfig);
      toast.success('Resident added successfully!');
      setShowAddResident(false);
      fetchResidents();
      fetchDashboardStats();
    } catch (error) {\n      if (error.response && error.response.status === 401) {\n        console.error(" 401 Unauthorized - clearing session\);\n toast.error(\Session expired. Please login again.\);\n logout();\n return;\n }
      toast.error(error.response?.data?.detail || 'Failed to add resident');
    }
  };

  const handleAddVehicle = async (e) => {
    e.preventDefault();
    const formData = new FormData(e.target);
    const vehicleData = {
      vehicle_number: formData.get('vehicle_number'),
      vehicle_name: formData.get('vehicle_name'),
      model: formData.get('model'),
      resident_id: formData.get('resident_id'),
      vehicle_type: formData.get('vehicle_type'),
      license_plate: formData.get('vehicle_number') // Use vehicle_number as license_plate
    };

    try {
      await axios.post(`${API}/vehicles`, vehicleData, axiosConfig);
      toast.success('Vehicle added successfully!');
      setShowAddVehicle(false);
      fetchVehicles();
    } catch (error) {\n      if (error.response && error.response.status === 401) {\n        console.error(" 401 Unauthorized - clearing session\);\n toast.error(\Session expired. Please login again.\);\n logout();\n return;\n }
      toast.error('Failed to add vehicle');
    }
  };

  const handleGenerateMonthlyBills = async () => {
    try {
      const response = await axios.post(`${API}/bills/generate-monthly`, {}, axiosConfig);
      toast.success(response.data.message);
      fetchBills();
      fetchDashboardStats();
    } catch (error) {\n      if (error.response && error.response.status === 401) {\n        console.error(" 401 Unauthorized - clearing session\);\n toast.error(\Session expired. Please login again.\);\n logout();\n return;\n }
      toast.error('Failed to generate monthly bills');
    }
  };

  const getPaymentStatusBadge = (status) => {
    const variants = {
      pending: 'default',
      paid: 'default',
      overdue: 'destructive',
      failed: 'destructive'
    };
    
    const colors = {
      pending: 'bg-yellow-100 text-yellow-800',
      paid: 'bg-green-100 text-green-800',
      overdue: 'bg-red-100 text-red-800',
      failed: 'bg-red-100 text-red-800'
    };

    return (
      <Badge className={colors[status] || 'bg-gray-100 text-gray-800'}>
        {status.charAt(0).toUpperCase() + status.slice(1)}
      </Badge>
    );
  };

  if (!stats) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p>Loading dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
{/* <div className="fixed inset-0 z-0">
  <img
    src="/blur.jpg"
    alt="Dashboard Background"
    className="w-full h-full object-cover filter blur-sm opacity-25"
  />
  <div className="absolute inset-0 bg-gradient-to-br from-blue-900/10 to-purple-900/10"></div>
</div> */}
<header className="bg-white shadow-sm border-b relative z-10">
       
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 bg-gradient-to-r from-blue-600 to-indigo-600 rounded-lg flex items-center justify-center">
                <Car className="w-5 h-5 text-white" />
              </div>
              <h1 className="text-xl font-bold text-gray-900">ParkMate Admin</h1>
            </div>
            
            <Button variant="outline" onClick={logout} className="flex items-center gap-2">
              <LogOut className="w-4 h-4" />
              Logout
            </Button>
          </div>
        
      </header>

      <div className=" bg-white max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Enhanced Dashboard Stats */}
        <EnhancedDashboardStats stats={stats} />

        {/* Main Content */}
        <Tabs defaultValue="parking" className="space-y-6">
          <TabsList>
            <TabsTrigger value="parking">Parking Grid</TabsTrigger>
            <TabsTrigger value="residents">Residents</TabsTrigger>
            <TabsTrigger value="vehicles">Vehicles</TabsTrigger>
            <TabsTrigger value="billing">Billing</TabsTrigger>
          </TabsList>

          <TabsContent value="parking">
            <Card>
              <CardHeader>
                <CardTitle>Parking Lot Overview</CardTitle>
                <CardDescription>
                  Enhanced parking grid with vehicle types, images, and detailed information
                </CardDescription>
              </CardHeader>
              <CardContent>
                <EnhancedParkingGrid 
                  slots={slots} 
                  onSlotClick={handleSlotClick} 
                  selectedSlot={selectedSlot}
                />
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="residents">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <div>
                  <CardTitle>Residents Management</CardTitle>
                  <CardDescription>Manage parking lot residents</CardDescription>
                </div>
                <Dialog open={showAddResident} onOpenChange={setShowAddResident}>
                  <DialogTrigger asChild>
                    <Button className="flex items-center gap-2">
                      <Plus className="w-4 h-4" />
                      Add Resident
                    </Button>
                  </DialogTrigger>
                  <DialogContent>
                    <DialogHeader>
                      <DialogTitle>Add New Resident</DialogTitle>
                    </DialogHeader>
                    <form onSubmit={handleAddResident} className="space-y-4">
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <Label>Resident ID</Label>
                          <Input name="resident_id" placeholder="e.g., R001" required />
                        </div>
                        <div>
                          <Label>Name</Label>
                          <Input name="name" placeholder="Full name" required />
                        </div>
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <Label>Floor No</Label>
                          <Input name="floor_no" type="number" placeholder="e.g., 1" required />
                        </div>
                        <div>
                          <Label>Door No</Label>
                          <Input name="door_no" placeholder="e.g., 101" required />
                        </div>
                      </div>
                      <div>
                        <Label>Contact</Label>
                        <Input name="contact" placeholder="Phone number" required />
                      </div>
                      <div>
                        <Label>Email</Label>
                        <Input name="email" type="email" placeholder="Email address" required />
                      </div>
                      <div>
                        <Label>Aadhar</Label>
                        <Input name="aadhar" placeholder="Aadhar number" required />
                      </div>
                      <div>
                        <Label>PIN</Label>
                        <Input name="pin" type="password" placeholder="4-digit PIN" required />
                      </div>
                      <Button type="submit" className="w-full">Add Resident</Button>
                    </form>
                  </DialogContent>
                </Dialog>
              </CardHeader>
              <CardContent>
                <div className="bg-white space-y-4">
                  {residents.map((resident) => (
                    <div key={resident.id} className="flex items-center justify-between p-4 border rounded-lg">
                      <div>
                        <h3 className="font-semibold">{resident.name}</h3>
                        <p className="text-sm text-gray-600">
                          {resident.resident_id} • Floor {resident.floor_no}, Door {resident.door_no}
                        </p>
                        <p className="text-sm text-gray-600">{resident.contact}</p>
                      </div>
                      <Badge variant={resident.status === 'Current' ? 'default' : 'secondary'}>
                        {resident.status}
                      </Badge>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="vehicles">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <div>
                  <CardTitle>Vehicle Management</CardTitle>
                  <CardDescription>Manage resident vehicles</CardDescription>
                </div>
                <Dialog open={showAddVehicle} onOpenChange={setShowAddVehicle}>
                  <DialogTrigger asChild>
                    <Button className="flex items-center gap-2">
                      <Plus className="w-4 h-4" />
                      Add Vehicle
                    </Button>
                  </DialogTrigger>
                  <DialogContent>
                    <DialogHeader>
                      <DialogTitle>Add New Vehicle</DialogTitle>
                    </DialogHeader>
                                      <form onSubmit={handleAddVehicle} className="space-y-4">
                    <div>
                      <Label>Vehicle Type</Label>
                      <Select name="vehicle_type" defaultValue="car" required>
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="car">🚗 Car</SelectItem>
                          <SelectItem value="motorcycle">🏍️ Motorcycle/Bike</SelectItem>
                          <SelectItem value="truck">🚚 Truck</SelectItem>
                          <SelectItem value="van">🚐 Van</SelectItem>
                          <SelectItem value="bus">🚌 Bus</SelectItem>
                          <SelectItem value="scooter">🛵 Scooter</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <Label>License Plate</Label>
                      <Input name="vehicle_number" placeholder="e.g., KA01AB1234" required />
                    </div>
                    <div>
                      <Label>Vehicle Name</Label>
                      <Input name="vehicle_name" placeholder="e.g., Honda City" required />
                    </div>
                    <div>
                      <Label>Model</Label>
                      <Input name="model" placeholder="e.g., 2023" required />
                    </div>
                    <div>
                      <Label>Resident</Label>
                      <Select name="resident_id" required>
                        <SelectTrigger>
                          <SelectValue placeholder="Select resident" />
                        </SelectTrigger>
                        <SelectContent>
                          {residents.map((resident) => (
                            <SelectItem key={resident.resident_id} value={resident.resident_id}>
                              {resident.name} ({resident.resident_id})
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <Button type="submit" className="w-full">Add Vehicle</Button>
                  </form>
                  </DialogContent>
                </Dialog>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {vehicles.map((vehicle) => {
                    const vehicleConfig = getVehicleTypeConfig(vehicle.vehicle_type || 'car');
                    return (
                      <div key={vehicle.id} className="flex items-center justify-between p-4 border rounded-lg">
                        <div className="flex items-center gap-3">
                          <div className="text-2xl">{vehicleConfig.emoji}</div>
                          <div>
                            <h3 className="font-semibold">{vehicle.license_plate || vehicle.vehicle_number}</h3>
                            <p className="text-sm text-gray-600">
                              {vehicle.vehicle_name} • {vehicle.model}
                            </p>
                            <p className="text-sm text-gray-600">
                              Type: {vehicleConfig.label} • Owner: {vehicle.resident_id}
                            </p>
                          </div>
                        </div>
                        <Badge variant="outline" className={vehicleConfig.color}>
                          {vehicle.vehicle_type || 'car'}
                        </Badge>
                      </div>
                    );
                  })}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="billing">
            <div className="space-y-6">
              <Card>
                <CardHeader className="flex flex-row items-center justify-between">
                  <div>
                    <CardTitle>Billing Management</CardTitle>
                    <CardDescription>Generate and manage monthly bills</CardDescription>
                  </div>
                  <Button onClick={handleGenerateMonthlyBills} className="flex items-center gap-2">
                    <Plus className="w-4 h-4" />
                    Generate Monthly Bills
                  </Button>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {bills.map((bill) => (
                      <div key={bill.id} className="flex items-center justify-between p-4 border rounded-lg">
                        <div>
                          <h3 className="font-semibold">Bill #{bill.bill_number}</h3>
                          <p className="text-sm text-gray-600">
                            Resident: {bill.resident_id} • Month: {bill.month}
                          </p>
                          <p className="text-sm text-gray-600">
                            Amount: ₹{bill.total_amount} • Due: {new Date(bill.due_date).toLocaleDateString()}
                          </p>
                        </div>
                        <div className="flex items-center gap-3">
                          {getPaymentStatusBadge(bill.status)}
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Payment Records</CardTitle>
                  <CardDescription>View all payment transactions</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {payments.map((payment) => (
                      <div key={payment.id} className="flex items-center justify-between p-4 border rounded-lg">
                        <div>
                          <h3 className="font-semibold">Payment #{payment.payment_id}</h3>
                          <p className="text-sm text-gray-600">
                            Resident: {payment.resident_id} • Amount: ₹{payment.amount}
                          </p>
                          <p className="text-sm text-gray-600">
                            Mode: {payment.payment_mode} • TXN: {payment.transaction_id}
                          </p>
                        </div>
                        <div className="flex items-center gap-2">
                          {payment.status === 'success' ? (
                            <CheckCircle className="w-5 h-5 text-green-600" />
                          ) : (
                            <XCircle className="w-5 h-5 text-red-600" />
                          )}
                          <Badge variant={payment.status === 'success' ? 'default' : 'destructive'}>
                            {payment.status}
                          </Badge>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>
        </Tabs>
      </div>



      {/* Enhanced Vehicle Assignment Dialog */}
      <EnhancedVehicleAssignmentDialog
        isOpen={showAssignDialog}
        onClose={() => setShowAssignDialog(false)}
        slot={selectedSlot}
        vehicles={vehicles}
        residents={residents}
        onSubmit={handleEnhancedAssignSlot}
      />

      {/* Slot Details Dialog for Occupied Slots */}
      {selectedSlot && selectedSlot.status === 'occupied' && (
        <Dialog open={!!selectedSlot} onOpenChange={() => setSelectedSlot(null)}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Parking Slot {selectedSlot.slot_number}</DialogTitle>
              <DialogDescription>Slot details and management</DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <div>
                <p><strong>Status:</strong> <Badge variant="destructive">Occupied</Badge></p>
                <p><strong>Vehicle ID:</strong> {selectedSlot.vehicle_id}</p>
                <p><strong>Resident ID:</strong> {selectedSlot.resident_id}</p>
                <p><strong>Parking Type:</strong> {selectedSlot.parking_type}</p>
                <p><strong>Assigned At:</strong> {new Date(selectedSlot.assigned_at).toLocaleString()}</p>
              </div>
              <div className="flex gap-3">
                <Button variant="destructive" onClick={handleReleaseVehicle} className="flex-1">
                  Release Vehicle
                </Button>
                <Button variant="outline" onClick={() => setSelectedSlot(null)}>
                  Close
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
};

// Resident Dashboard Component
const ResidentDashboard = () => {
  const [resident, setResident] = useState(null);
  const [bills, setBills] = useState([]);
  const [payments, setPayments] = useState([]);
  const [vehicles, setVehicles] = useState([]);
  const [slots, setSlots] = useState([]);
  const [allSlots, setAllSlots] = useState([]);
  const [selectedBill, setSelectedBill] = useState(null);
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [billingStats, setBillingStats] = useState(null);
  const [activeResidentTab, setActiveResidentTab] = useState('billing');
  const { user, logout } = useAuth();

  const axiosConfig = {
    headers: { Authorization: `Bearer ${user.token}` }
  };

  useEffect(() => {
    fetchResidentData();
  }, []);

  // Refresh bills when switching to the bills tab
  useEffect(() => {
    if (activeResidentTab === 'bills') {
      fetchBills();
    }
  }, [activeResidentTab]);

  const fetchResidentData = async () => {
    // Check if user and token are available
    if (!user || !user.token) {
      console.error('No user or token available');
      toast.error('Session expired. Please login again.');
      logout();
      return;
    }
    try {
      // Get current resident info using residentId
      const residentResponse = await axios.get(`${API}/residents/${user.residentId}`, axiosConfig);
      setResident(residentResponse.data);
      
      // Fetch resident-specific data
      await fetchBills();
      await fetchPayments();
      await fetchVehicles();
      await fetchParkingSlots();
      calculateBillingStats();
    } catch (error) {
      if (error.response && error.response.status === 401) {
        console.error('401 Unauthorized - clearing session');
        toast.error('Session expired. Please login again.');
        logout();
        return;
      }
      console.error('Error loading resident data:', error);
      toast.error('Failed to load resident data');
    }
  };

  const fetchBills = async () => {
    try {
      const response = await axios.get(`${API}/bills/resident/${user.residentId}`, axiosConfig);
      setBills(response.data);
    } catch (error) {\n      if (error.response && error.response.status === 401) {\n        console.error(" 401 Unauthorized - clearing session\);\n toast.error(\Session expired. Please login again.\);\n logout();\n return;\n }
      console.error('Failed to fetch bills:', error);
      toast.error('Failed to fetch bills');
    }
  };

  const fetchPayments = async () => {
    try {
      const response = await axios.get(`${API}/payments`, axiosConfig);
      // Filter to only this resident's payments
      const residentPayments = response.data.filter(p => p.resident_id === user.residentId);
      setPayments(residentPayments);
    } catch (error) {\n      if (error.response && error.response.status === 401) {\n        console.error(" 401 Unauthorized - clearing session\);\n toast.error(\Session expired. Please login again.\);\n logout();\n return;\n }
      console.error('Failed to fetch payments:', error);
      toast.error('Failed to fetch payments');
    }
  };

  const fetchVehicles = async () => {
    try {
      // Get vehicles for this resident using the dedicated endpoint
      const response = await axios.get(`${API}/vehicles/resident/${user.residentId}`, axiosConfig);
      setVehicles(response.data);
    } catch (error) {\n      if (error.response && error.response.status === 401) {\n        console.error(" 401 Unauthorized - clearing session\);\n toast.error(\Session expired. Please login again.\);\n logout();\n return;\n }
      console.error('Could not fetch vehicles:', error);
      // Vehicles endpoint requires proper permissions
      console.log('Could not fetch vehicles');
    }
  };

  const fetchParkingSlots = async () => {
    try {
      const response = await axios.get(`${API}/parking-slots`, axiosConfig);
      // Store all slots for the parking grid view
      setAllSlots(response.data);
      // Filter to only this resident's assigned slots for the "My Parking" view
      const residentSlots = response.data.filter(s => s.resident_id === user.residentId);
      setSlots(residentSlots);
    } catch (error) {\n      if (error.response && error.response.status === 401) {\n        console.error(" 401 Unauthorized - clearing session\);\n toast.error(\Session expired. Please login again.\);\n logout();\n return;\n }
      console.error('Failed to fetch parking slots:', error);
      toast.error('Failed to fetch parking slots');
    }
  };

  const calculateBillingStats = () => {
    const totalPaid = payments.filter(p => p.status === 'success').reduce((sum, p) => sum + p.amount, 0);
    const totalPending = bills.filter(b => b.status === 'pending').reduce((sum, b) => sum + b.total_amount, 0);
    const totalOverdue = bills.filter(b => b.status === 'overdue').reduce((sum, b) => sum + b.total_amount, 0);
    const paidBills = bills.filter(b => b.status === 'paid').length;
    const pendingBills = bills.filter(b => b.status === 'pending').length;
    
    setBillingStats({
      totalPaid,
      totalPending,
      totalOverdue,
      totalBills: bills.length,
      paidBills,
      pendingBills,
      totalPayments: payments.length
    });
  };

  useEffect(() => {
    calculateBillingStats();
  }, [bills, payments]);

  const handlePaymentClick = (bill) => {
    setSelectedBill(bill);
    setShowPaymentModal(true);
  };

  const getPaymentStatusBadge = (status) => {
    const colors = {
      pending: 'bg-yellow-100 text-yellow-800',
      paid: 'bg-green-100 text-green-800',
      overdue: 'bg-red-100 text-red-800',
      failed: 'bg-red-100 text-red-800'
    };

    return (
      <Badge className={colors[status] || 'bg-gray-100 text-gray-800'}>
        {status.charAt(0).toUpperCase() + status.slice(1)}
      </Badge>
    );
  };

  if (!resident) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p>Loading resident dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 bg-gradient-to-r from-green-600 to-teal-600 rounded-lg flex items-center justify-center">
                <Car className="w-5 h-5 text-white" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-gray-900">ParkMate Resident</h1>
                <p className="text-sm text-gray-600">Welcome, {resident.name}</p>
              </div>
            </div>
            
            <Button variant="outline" onClick={logout} className="flex items-center gap-2">
              <LogOut className="w-4 h-4" />
              Logout
            </Button>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Billing Overview Stats */}
        <div className="mb-8">
          <h2 className="text-2xl font-bold text-gray-900 mb-4 flex items-center gap-2">
            <CreditCard className="w-6 h-6 text-blue-600" />
            Billing Overview
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-600">Total Paid</p>
                    <p className="text-2xl font-bold text-green-600">₹{billingStats?.totalPaid || 0}</p>
                  </div>
                  <CheckCircle className="w-8 h-8 text-green-600" />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-600">Pending Amount</p>
                    <p className="text-2xl font-bold text-yellow-600">₹{billingStats?.totalPending || 0}</p>
                  </div>
                  <Clock className="w-8 h-8 text-yellow-600" />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-600">Overdue Amount</p>
                    <p className="text-2xl font-bold text-red-600">₹{billingStats?.totalOverdue || 0}</p>
                  </div>
                  <XCircle className="w-8 h-8 text-red-600" />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-600">Total Bills</p>
                    <p className="text-2xl font-bold text-blue-600">{billingStats?.totalBills || 0}</p>
                  </div>
                  <Receipt className="w-8 h-8 text-blue-600" />
                </div>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Main Content */}
        <Tabs value={activeResidentTab} onValueChange={setActiveResidentTab} className="space-y-6">
          <TabsList>
            <TabsTrigger value="billing">
              <CreditCard className="w-4 h-4 mr-2" />
              Billing & Payments
            </TabsTrigger>
            <TabsTrigger value="bills">
              <Receipt className="w-4 h-4 mr-2" />
              Detailed Bills
            </TabsTrigger>
            <TabsTrigger value="payments">
              <IndianRupee className="w-4 h-4 mr-2" />
              Payment History
            </TabsTrigger>
            <TabsTrigger value="parking">
              <MapPin className="w-4 h-4 mr-2" />
              My Parking
            </TabsTrigger>
            <TabsTrigger value="parking-grid">
              <BarChart3 className="w-4 h-4 mr-2" />
              Parking Grid
            </TabsTrigger>
            <TabsTrigger value="profile">
              <User className="w-4 h-4 mr-2" />
              Profile
            </TabsTrigger>
          </TabsList>

          {/* Billing & Payments Summary */}
          <TabsContent value="billing">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Recent Bills */}
              <Card>
                <CardHeader>
                  <CardTitle>Recent Bills</CardTitle>
                  <CardDescription>Your latest parking bills</CardDescription>
                </CardHeader>
                <CardContent>
                  {bills.length === 0 ? (
                    <div className="text-center py-8 text-gray-500">
                      <Receipt className="w-12 h-12 mx-auto mb-4 opacity-50" />
                      <p>No bills found</p>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {bills.slice(0, 5).map((bill) => (
                        <div key={bill.id} className="flex items-center justify-between p-3 border rounded-lg hover:bg-gray-50">
                          <div>
                            <div className="flex items-center gap-2">
                              <h4 className="font-semibold text-sm">#{bill.bill_number}</h4>
                              {getPaymentStatusBadge(bill.status)}
                            </div>
                            <p className="text-xs text-gray-600">{bill.month} • Due: {new Date(bill.due_date).toLocaleDateString()}</p>
                          </div>
                          <div className="text-right">
                            <p className="font-bold">₹{bill.total_amount}</p>
                            {bill.status === 'pending' && (
                              <Button size="sm" onClick={() => handlePaymentClick(bill)} className="mt-1">
                                Pay
                              </Button>
                            )}
                          </div>
                        </div>
                      ))}
                      {bills.length > 5 && (
                        <Button variant="outline" className="w-full" onClick={() => document.querySelector('[value="bills"]').click()}>
                          View All Bills
                        </Button>
                      )}
                    </div>
                  )}
                </CardContent>
              </Card>

              {/* Recent Payments */}
              <Card>
                <CardHeader>
                  <CardTitle>Recent Payments</CardTitle>
                  <CardDescription>Your latest payment transactions</CardDescription>
                </CardHeader>
                <CardContent>
                  {payments.length === 0 ? (
                    <div className="text-center py-8 text-gray-500">
                      <IndianRupee className="w-12 h-12 mx-auto mb-4 opacity-50" />
                      <p>No payments found</p>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {payments.slice(0, 5).map((payment) => (
                        <div key={payment.id} className="flex items-center justify-between p-3 border rounded-lg">
                          <div>
                            <div className="flex items-center gap-2">
                              <h4 className="font-semibold text-sm">#{payment.payment_id}</h4>
                              <Badge className={payment.status === 'success' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}>
                                {payment.status === 'success' ? 'Success' : 'Failed'}
                              </Badge>
                            </div>
                            <p className="text-xs text-gray-600">{payment.payment_mode?.toUpperCase()} • {new Date(payment.payment_date).toLocaleDateString()}</p>
                          </div>
                          <div className="text-right">
                            <p className="font-bold text-green-600">₹{payment.amount}</p>
                          </div>
                        </div>
                      ))}
                      {payments.length > 5 && (
                        <Button variant="outline" className="w-full" onClick={() => document.querySelector('[value="payments"]').click()}>
                          View All Payments
                        </Button>
                      )}
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* Detailed Bills */}
          <TabsContent value="bills">
            <Card>
              <CardHeader>
                <CardTitle>All Bills</CardTitle>
                <CardDescription>Complete list of your parking bills with detailed breakdown and QR codes</CardDescription>
              </CardHeader>
              <CardContent>
                {bills.length === 0 ? (
                  <div className="text-center py-8 text-gray-500">
                    <Receipt className="w-12 h-12 mx-auto mb-4 opacity-50" />
                    <p>No bills found</p>
                  </div>
                ) : (
                  <div className="space-y-6">
                    {bills.map((bill) => (
                      <div key={bill.id} className="border rounded-lg p-6 hover:bg-gray-50 bg-white shadow-sm">
                        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                          {/* Left: Bill Details */}
                          <div className="lg:col-span-2">
                            <div className="flex items-center justify-between mb-4">
                              <div className="flex items-center gap-3">
                                <h3 className="font-semibold text-lg">Bill #{bill.bill_number}</h3>
                                {getPaymentStatusBadge(bill.status)}
                              </div>
                              <div className="text-right">
                                <p className="text-3xl font-bold text-blue-600">₹{bill.total_amount}</p>
                                <p className="text-xs text-gray-500 mt-1">Total Amount</p>
                              </div>
                            </div>
                            
                            {/* Bill Period and Dates */}
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4 p-3 bg-gray-50 rounded-lg text-sm">
                              <div>
                                <p className="text-gray-600 font-medium">Billing Period</p>
                                <p className="font-semibold">{bill.month}</p>
                              </div>
                              <div>
                                <p className="text-gray-600 font-medium">Due Date</p>
                                <p className="font-semibold">{new Date(bill.due_date).toLocaleDateString()}</p>
                              </div>
                              <div>
                                <p className="text-gray-600 font-medium">Created On</p>
                                <p className="font-semibold">{new Date(bill.created_at).toLocaleDateString()}</p>
                              </div>
                            </div>

                            {/* Parking and Vehicle Info */}
                            {(bill.parking_type || bill.vehicle_type) && (
                              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4 p-3 bg-blue-50 rounded-lg text-sm">
                                {bill.parking_type && (
                                  <div>
                                    <p className="text-blue-600 font-medium">Parking Type</p>
                                    <p className="font-semibold capitalize">{bill.parking_type} Pass</p>
                                  </div>
                                )}
                                {bill.vehicle_type && (
                                  <div>
                                    <p className="text-blue-600 font-medium">Vehicle Type</p>
                                    <p className="font-semibold capitalize">{bill.vehicle_type}</p>
                                  </div>
                                )}
                              </div>
                            )}

                            {/* Amount Breakdown */}
                            <div className="space-y-2 p-3 bg-gray-50 rounded-lg text-sm">
                              <div className="flex justify-between items-center">
                                <span className="text-gray-600">Base Amount ({bill.parking_type || 'Monthly'}):</span>
                                <span className="font-medium">₹{bill.amount}</span>
                              </div>
                              <div className="flex justify-between items-center">
                                <span className="text-gray-600">Service Tax (5%):</span>
                                <span className="font-medium">₹{bill.service_tax}</span>
                              </div>
                              {bill.late_fees > 0 && (
                                <div className="flex justify-between items-center text-red-600">
                                  <span>Late Fees:</span>
                                  <span className="font-medium">₹{bill.late_fees}</span>
                                </div>
                              )}
                              <div className="flex justify-between items-center font-bold text-base mt-2 pt-2 border-t">
                                <span>Total Amount:</span>
                                <span className="text-blue-600">₹{bill.total_amount + (bill.late_fees || 0)}</span>
                              </div>
                            </div>

                            {/* Action Button */}
                            {bill.status === 'pending' && (
                              <Button onClick={() => handlePaymentClick(bill)} className="w-full mt-4">
                                <IndianRupee className="w-4 h-4 mr-2" />
                                Pay Now
                              </Button>
                            )}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Payment History */}
          <TabsContent value="payments">
            <Card>
              <CardHeader>
                <CardTitle>Complete Payment History</CardTitle>
                <CardDescription>All your payment transactions with detailed information</CardDescription>
              </CardHeader>
              <CardContent>
                {payments.length === 0 ? (
                  <div className="text-center py-8 text-gray-500">
                    <IndianRupee className="w-12 h-12 mx-auto mb-4 opacity-50" />
                    <p>No payments found</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {payments.map((payment) => (
                      <div key={payment.id} className="border rounded-lg p-4">
                        <div className="flex items-center justify-between mb-3">
                          <div className="flex items-center gap-3">
                            <h3 className="font-semibold text-lg">Payment #{payment.payment_id}</h3>
                            <Badge className={payment.status === 'success' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}>
                              {payment.status === 'success' ? 'Success' : 'Failed'}
                            </Badge>
                          </div>
                          <div className="text-right">
                            <p className="text-2xl font-bold text-green-600">₹{payment.amount}</p>
                          </div>
                        </div>
                        
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                          <div>
                            <p className="text-gray-600">Payment Mode</p>
                            <p className="font-medium">{payment.payment_mode?.toUpperCase()}</p>
                          </div>
                          <div>
                            <p className="text-gray-600">Transaction ID</p>
                            <p className="font-medium">{payment.transaction_id}</p>
                          </div>
                          <div>
                            <p className="text-gray-600">Payment Date</p>
                            <p className="font-medium">{new Date(payment.payment_date).toLocaleString()}</p>
                          </div>
                          <div>
                            <p className="text-gray-600">Bill ID</p>
                            <p className="font-medium">#{payment.bill_id}</p>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Parking Tab */}
          <TabsContent value="parking">
            <Card>
              <CardHeader>
                <CardTitle>My Parking Slots</CardTitle>
                <CardDescription>Your assigned parking slots and vehicles</CardDescription>
              </CardHeader>
              <CardContent>
                {slots.length === 0 ? (
                  <div className="text-center py-8 text-gray-500">
                    <MapPin className="w-12 h-12 mx-auto mb-4 opacity-50" />
                    <p>No parking slots assigned</p>
                    <p className="text-sm mt-2">Contact admin to get a parking slot assigned</p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {slots.map((slot) => (
                      <div key={slot.id} className="p-4 border rounded-lg bg-white">
                        <div className="flex items-center justify-between mb-3">
                          <h3 className="font-bold text-lg">Slot #{slot.slot_number}</h3>
                          <Badge className={slot.status === 'occupied' ? 'bg-green-100 text-green-800' : 'bg-blue-100 text-blue-800'}>
                            {slot.status === 'occupied' ? 'Assigned' : slot.status}
                          </Badge>
                        </div>
                        {slot.vehicle_name && (
                          <div className="space-y-2">
                            <p className="text-sm text-gray-600">
                              <span className="font-medium">Vehicle:</span> {slot.vehicle_name}
                            </p>
                            {slot.license_plate && (
                              <p className="text-sm text-gray-600">
                                <span className="font-medium">Plate:</span> {slot.license_plate}
                              </p>
                            )}
                            {slot.vehicle_type && (
                              <p className="text-sm text-gray-600">
                                <span className="font-medium">Type:</span> {slot.vehicle_type}
                              </p>
                            )}
                            <p className="text-sm text-gray-600">
                              <span className="font-medium">Parking:</span> {slot.parking_type}
                            </p>
                            <p className="text-sm text-gray-500">
                              Assigned: {new Date(slot.assigned_at).toLocaleDateString()}
                            </p>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Parking Grid Tab */}
          <TabsContent value="parking-grid">
            <Card>
              <CardHeader>
                <CardTitle>Parking Lot Overview</CardTitle>
                <CardDescription>
                  View all parking slots and their current status
                </CardDescription>
              </CardHeader>
              <CardContent>
                <EnhancedParkingGrid 
                  slots={allSlots} 
                  onSlotClick={() => {}}
                  readOnly={true}
                />
              </CardContent>
            </Card>
          </TabsContent>

          {/* Profile Tab */}
          <TabsContent value="profile">
            <Card>
              <CardHeader>
                <CardTitle>My Profile</CardTitle>
                <CardDescription>Your resident information</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-4">
                    <div>
                      <Label className="text-gray-500">Resident ID</Label>
                      <p className="text-lg font-medium">{resident.resident_id}</p>
                    </div>
                    <div>
                      <Label className="text-gray-500">Full Name</Label>
                      <p className="text-lg font-medium">{resident.name}</p>
                    </div>
                    <div>
                      <Label className="text-gray-500">Email</Label>
                      <p className="text-lg font-medium">{resident.email}</p>
                    </div>
                  </div>
                  <div className="space-y-4">
                    <div>
                      <Label className="text-gray-500">Contact</Label>
                      <p className="text-lg font-medium">{resident.contact}</p>
                    </div>
                    <div>
                      <Label className="text-gray-500">Floor / Door</Label>
                      <p className="text-lg font-medium">Floor {resident.floor_no}, Door {resident.door_no}</p>
                    </div>
                    <div>
                      <Label className="text-gray-500">Status</Label>
                      <Badge className={resident.status === 'Current' ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'}>
                        {resident.status}
                      </Badge>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>

      {/* Payment Modal */}
      <PaymentModal
        bill={selectedBill}
        isOpen={showPaymentModal}
        onClose={() => {
          setShowPaymentModal(false);
          setSelectedBill(null);
        }}
        onPaymentSuccess={() => {
          fetchBills();
          fetchPayments();
          calculateBillingStats();
        }}
      />
    </div>
  );
};

// Main App Component
function App() {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p>Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="App">
      <Toaster position="top-right" />
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={!user ? <LoginPage /> : <Navigate to="/dashboard" />} />
          <Route path="/dashboard" element={
            user ? (
              user.userType === 'admin' ? <AdminDashboard /> : <ResidentDashboard />
            ) : (
              <Navigate to="/login" />
            )
          } />
          <Route path="/" element={<Navigate to={user ? "/dashboard" : "/login"} />} />
        </Routes>
      </BrowserRouter>
    </div>
  );
}

// Wrap App with AuthProvider
const AppWithAuth = () => (
  <AuthProvider>
    <App />
  </AuthProvider>
);

export default AppWithAuth;
