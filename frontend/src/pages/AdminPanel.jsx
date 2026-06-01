import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useSocket } from '../context/SocketContext';
import { useToast } from '../context/ToastContext';
import api from '../config/api';
import { Play, Pause, Trash2, Plus, Clock, Users, CheckCircle, RotateCcw, AlertCircle, PlusCircle } from 'lucide-react';
import GlassCard from '../components/GlassCard';
import QueueSkeleton from '../components/QueueSkeleton';
import { motion, AnimatePresence } from 'framer-motion';

const AdminPanel = () => {
  const { user } = useAuth();
  const { joinQueueRoom, leaveQueueRoom, socket } = useSocket();
  const { addToast } = useToast();

  const [queues, setQueues] = useState([]);
  const [selectedQueue, setSelectedQueue] = useState(null);
  const [analytics, setAnalytics] = useState(null);
  const [tokens, setTokens] = useState([]);
  const [loading, setLoading] = useState(true);

  // Form States
  const [newQueueName, setNewQueueName] = useState('');
  const [newQueueDesc, setNewQueueDesc] = useState('');
  const [newQueueTime, setNewQueueTime] = useState(10);
  const [createModalOpen, setCreateModalOpen] = useState(false);

  // Walk-in Guest Form States
  const [walkinName, setWalkinName] = useState('');
  const [walkinModalOpen, setWalkinModalOpen] = useState(false);

  // Counter State
  const [counterNum, setCounterNum] = useState('Counter 1');

  // Fetch admin queues
  const fetchAdminQueues = async () => {
    try {
      const response = await api.get('/queues');
      if (response.data.success) {
        // Filter queues owned by this admin
        const adminQueues = response.data.data.filter(q => q.admin._id === user?._id);
        setQueues(adminQueues);
        if (adminQueues.length > 0 && !selectedQueue) {
          setSelectedQueue(adminQueues[0]);
        }
      }
    } catch (error) {
      console.error('Error loading admin queues:', error);
      addToast('Failed to load queues', 'error');
    } finally {
      setLoading(false);
    }
  };

  // Fetch tokens and analytics for selected queue
  const fetchQueueData = async () => {
    if (!selectedQueue) return;
    try {
      const [tokensRes, analyticsRes] = await Promise.all([
        api.get(`/tokens/queue/${selectedQueue._id}`),
        api.get(`/queues/${selectedQueue._id}/analytics`)
      ]);

      if (tokensRes.data.success) {
        setTokens(tokensRes.data.data);
      }
      if (analyticsRes.data.success) {
        setAnalytics(analyticsRes.data.data);
      }
    } catch (error) {
      console.error('Error loading queue details:', error);
    }
  };

  useEffect(() => {
    fetchAdminQueues();
  }, [user]);

  // Handle selected queue shifts
  useEffect(() => {
    if (!selectedQueue) return;
    
    joinQueueRoom(selectedQueue._id);
    fetchQueueData();

    return () => {
      leaveQueueRoom(selectedQueue._id);
    };
  }, [selectedQueue]);

  // Listen for socket events
  useEffect(() => {
    if (!socket || !selectedQueue) return;

    const handleSocketUpdate = () => {
      fetchQueueData();
    };

    socket.on('token_joined', handleSocketUpdate);
    socket.on('token_called', handleSocketUpdate);
    socket.on('token_completed', handleSocketUpdate);
    socket.on('token_skipped', handleSocketUpdate);
    socket.on('queue_status_changed', handleSocketUpdate);

    return () => {
      socket.off('token_joined', handleSocketUpdate);
      socket.off('token_called', handleSocketUpdate);
      socket.off('token_completed', handleSocketUpdate);
      socket.off('token_skipped', handleSocketUpdate);
      socket.off('queue_status_changed', handleSocketUpdate);
    };
  }, [socket, selectedQueue]);

  // Create queue handler
  const handleCreateQueue = async (e) => {
    e.preventDefault();
    if (!newQueueName) return;

    try {
      const response = await api.post('/queues', {
        name: newQueueName,
        description: newQueueDesc,
        averageServiceTime: newQueueTime
      });

      if (response.data.success) {
        addToast('Queue created successfully!', 'success');
        setCreateModalOpen(false);
        setNewQueueName('');
        setNewQueueDesc('');
        setNewQueueTime(10);
        
        // Refresh and set as selected
        const updatedQueues = [...queues, response.data.data];
        setQueues(updatedQueues);
        setSelectedQueue(response.data.data);
      }
    } catch (error) {
      addToast('Failed to create queue', 'error');
    }
  };

  // Pause / Resume queue
  const handleToggleStatus = async () => {
    if (!selectedQueue) return;
    const targetStatus = selectedQueue.status === 'active' ? 'paused' : 'active';
    try {
      const response = await api.put(`/queues/${selectedQueue._id}/status`, {
        status: targetStatus
      });
      if (response.data.success) {
        addToast(`Queue status updated to ${targetStatus}`, 'success');
        setSelectedQueue(response.data.data);
        // Refresh local lists
        setQueues(prev => prev.map(q => q._id === selectedQueue._id ? response.data.data : q));
      }
    } catch (error) {
      addToast('Failed to update status', 'error');
    }
  };

  // Delete queue
  const handleDeleteQueue = async () => {
    if (!selectedQueue) return;
    if (!window.confirm(`Are you sure you want to delete "${selectedQueue.name}"? This removes all active tickets.`)) return;

    try {
      const response = await api.delete(`/queues/${selectedQueue._id}`);
      if (response.data.success) {
        addToast('Queue deleted successfully', 'success');
        const remaining = queues.filter(q => q._id !== selectedQueue._id);
        setQueues(remaining);
        setSelectedQueue(remaining.length > 0 ? remaining[0] : null);
        setAnalytics(null);
        setTokens([]);
      }
    } catch (error) {
      addToast('Failed to delete queue', 'error');
    }
  };

  // Add Walk-in Guest
  const handleAddWalkin = async (e) => {
    e.preventDefault();
    if (!walkinName || !selectedQueue) return;

    try {
      const response = await api.post('/tokens/join', {
        queueId: selectedQueue._id,
        customerName: walkinName
      });
      if (response.data.success) {
        addToast(`Walk-in ticket #${response.data.data.tokenNumber} added!`, 'success');
        setWalkinModalOpen(false);
        setWalkinName('');
        fetchQueueData();
      }
    } catch (error) {
      addToast('Failed to create walk-in ticket', 'error');
    }
  };

  // Call Next FIFO Token
  const handleCallNext = async () => {
    const nextWaiting = tokens.find(t => t.status === 'waiting');
    if (!nextWaiting) {
      addToast('No waiting customers in line!', 'info');
      return;
    }

    try {
      const response = await api.post(`/tokens/${nextWaiting._id}/call`, {
        counter: counterNum
      });
      if (response.data.success) {
        addToast(`Called Token #${response.data.data.tokenNumber} to ${counterNum}`, 'success');
        fetchQueueData();
      }
    } catch (error) {
      addToast('Failed to call next token', 'error');
    }
  };

  // Complete Token Service
  const handleCompleteToken = async (tokenId) => {
    try {
      const response = await api.post(`/tokens/${tokenId}/complete`);
      if (response.data.success) {
        addToast('Service completed!', 'success');
        fetchQueueData();
      }
    } catch (error) {
      addToast('Failed to complete token', 'error');
    }
  };

  // Skip Token (Customer Absent)
  const handleSkipToken = async (tokenId) => {
    try {
      const response = await api.post(`/tokens/${tokenId}/skip`);
      if (response.data.success) {
        addToast('Token marked as skipped', 'info');
        fetchQueueData();
      }
    } catch (error) {
      addToast('Failed to skip token', 'error');
    }
  };

  const calledToken = tokens.find(t => t.status === 'called');
  const waitingList = tokens.filter(t => t.status === 'waiting');

  if (loading) {
    return (
      <div className="min-h-[calc(100vh-76px)] bg-background-light dark:bg-background-dark p-12">
        <QueueSkeleton type="stats" count={1} />
      </div>
    );
  }

  return (
    <div className="relative min-h-[calc(100vh-76px)] bg-background-light dark:bg-background-dark text-slate-800 dark:text-white p-6 md:p-12 overflow-hidden">
      
      {/* Background Blobs */}
      <div className="absolute top-10 left-1/4 w-[400px] h-[400px] rounded-full bg-blob-purple filter blur-[120px] pointer-events-none opacity-40 dark:opacity-20" />
      <div className="absolute bottom-10 right-1/4 w-[400px] h-[400px] rounded-full bg-blob-cyan filter blur-[120px] pointer-events-none opacity-40 dark:opacity-15" />

      <div className="max-w-7xl mx-auto space-y-8 relative z-10">
        
        {/* Header section */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 pb-4 border-b border-slate-200/50 dark:border-slate-800/80">
          <div className="space-y-1">
            <h1 className="text-3xl font-extrabold tracking-tight">Queue Management Panel</h1>
            <p className="text-sm text-slate-400 font-medium">Control departments, check speed metrics, and call customer tokens.</p>
          </div>
          
          <button
            onClick={() => setCreateModalOpen(true)}
            className="flex items-center gap-2 px-5 py-3 rounded-2xl bg-gradient-to-r from-brand-purple to-brand-purple-dark text-white text-sm font-bold shadow-lg shadow-brand-purple/20 hover:shadow-glow-purple transition-all duration-300 transform hover:-translate-y-0.5"
          >
            <Plus className="w-4 h-4" />
            Create New Queue
          </button>
        </div>

        {queues.length === 0 ? (
          <div className="text-center py-20 border border-dashed border-slate-200 dark:border-slate-800 rounded-3xl">
            <AlertCircle className="w-12 h-12 text-slate-500 mx-auto mb-4" />
            <h3 className="text-xl font-bold">No queues set up yet</h3>
            <p className="text-sm text-slate-400 mt-1 mb-6 max-w-sm mx-auto">Create a queue to begin issuing numbers and managing customer turnarounds.</p>
            <button
              onClick={() => setCreateModalOpen(true)}
              className="px-5 py-2.5 rounded-xl bg-brand-purple text-white font-bold text-sm"
            >
              Set up First Queue
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            
            {/* Left Column: Queues Sidebar Picker (4 Cols) */}
            <div className="lg:col-span-4 space-y-4">
              <h3 className="text-sm font-bold uppercase tracking-wider text-slate-400 pl-1">My Departments</h3>
              <div className="flex flex-col gap-3">
                {queues.map((q) => (
                  <button
                    key={q._id}
                    onClick={() => setSelectedQueue(q)}
                    className={`w-full text-left p-4 rounded-2xl border transition-all flex justify-between items-center ${
                      selectedQueue?._id === q._id
                        ? 'border-brand-purple bg-brand-purple/10 text-white shadow-md shadow-brand-purple/5'
                        : 'border-black/5 dark:border-white/5 bg-slate-100/40 dark:bg-slate-900/30 hover:bg-slate-100/60 dark:hover:bg-slate-900/50 text-slate-700 dark:text-slate-300'
                    }`}
                  >
                    <div>
                      <h4 className="font-extrabold text-slate-900 dark:text-white leading-tight">{q.name}</h4>
                      <span className="text-[10px] text-slate-400 mt-1 block">
                        Speed: {q.averageServiceTime || 10} mins / ticket
                      </span>
                    </div>

                    <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                      q.status === 'paused'
                        ? 'bg-rose-500/10 text-rose-400 border border-rose-500/20'
                        : 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                    }`}>
                      {q.status === 'paused' ? 'Paused' : 'Active'}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            {/* Right Column: Console & Analytics (8 Cols) */}
            <div className="lg:col-span-8 space-y-6">
              {selectedQueue && (
                <>
                  {/* Selected Queue Context Header */}
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-5 rounded-2xl border border-black/5 dark:border-white/5 bg-slate-100/20 dark:bg-slate-900/10">
                    <div>
                      <h2 className="text-2xl font-extrabold tracking-tight">{selectedQueue.name}</h2>
                      <p className="text-xs text-slate-400 mt-1">{selectedQueue.description || 'No description'}</p>
                    </div>

                    <div className="flex items-center gap-3">
                      {/* Walk-in ticket button */}
                      <button
                        onClick={() => setWalkinModalOpen(true)}
                        className="flex items-center gap-1.5 px-4 py-2 border border-brand-cyan/30 bg-brand-cyan/10 hover:bg-brand-cyan/20 text-brand-cyan rounded-xl text-xs font-bold transition-colors"
                      >
                        <PlusCircle className="w-4 h-4" />
                        Walk-in Guest
                      </button>

                      {/* Pause/Resume Status Switcher */}
                      <button
                        onClick={handleToggleStatus}
                        className={`flex items-center gap-1.5 px-4 py-2 border rounded-xl text-xs font-bold transition-all ${
                          selectedQueue.status === 'active'
                            ? 'border-amber-500/30 bg-amber-500/10 text-amber-500 hover:bg-amber-500/20'
                            : 'border-emerald-500/30 bg-emerald-500/10 text-emerald-400 hover:bg-emerald-500/20'
                        }`}
                      >
                        {selectedQueue.status === 'active' ? (
                          <>
                            <Pause className="w-4 h-4" />
                            Pause Queue
                          </>
                        ) : (
                          <>
                            <Play className="w-4 h-4" />
                            Resume Queue
                          </>
                        )}
                      </button>

                      {/* Delete Queue */}
                      <button
                        onClick={handleDeleteQueue}
                        className="p-2 text-rose-500 hover:bg-rose-500/10 rounded-xl transition-all"
                        title="Delete Department"
                      >
                        <Trash2 className="w-4.5 h-4.5" />
                      </button>
                    </div>
                  </div>

                  {/* Analytics Stats Grid */}
                  {analytics && (
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                      <div className="p-4 rounded-xl border border-black/5 dark:border-white/5 bg-slate-100/30 dark:bg-slate-900/20">
                        <span className="text-[10px] text-slate-400 font-bold uppercase block mb-1">Waiting</span>
                        <h4 className="text-2xl font-bold">{analytics.waitingTokens}</h4>
                      </div>
                      <div className="p-4 rounded-xl border border-black/5 dark:border-white/5 bg-slate-100/30 dark:bg-slate-900/20">
                        <span className="text-[10px] text-slate-400 font-bold uppercase block mb-1">Served</span>
                        <h4 className="text-2xl font-bold text-emerald-400">{analytics.completedTokens}</h4>
                      </div>
                      <div className="p-4 rounded-xl border border-black/5 dark:border-white/5 bg-slate-100/30 dark:bg-slate-900/20">
                        <span className="text-[10px] text-slate-400 font-bold uppercase block mb-1">Skipped</span>
                        <h4 className="text-2xl font-bold text-rose-400">{analytics.skippedTokens}</h4>
                      </div>
                      <div className="p-4 rounded-xl border border-black/5 dark:border-white/5 bg-slate-100/30 dark:bg-slate-900/20">
                        <span className="text-[10px] text-slate-400 font-bold uppercase block mb-1">Avg Wait</span>
                        <h4 className="text-2xl font-bold text-brand-cyan">{analytics.avgWaitTime}m</h4>
                      </div>
                    </div>
                  )}

                  {/* Operational Console Grid */}
                  <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
                    
                    {/* Active Controller (Called Token) - 7 Cols */}
                    <div className="md:col-span-7 space-y-4">
                      <h3 className="text-sm font-bold uppercase tracking-wider text-slate-400 pl-1">Calling Screen</h3>
                      
                      <GlassCard hoverGlow="cyan" className="p-8 text-center flex flex-col items-center justify-center space-y-6 min-h-[300px]">
                        {calledToken ? (
                          <>
                            <span className="px-3.5 py-1 rounded-full bg-brand-cyan/15 text-brand-cyan border border-brand-cyan/20 text-xs font-bold uppercase tracking-wider">
                              Calling Now
                            </span>
                            
                            <div className="space-y-1">
                              <h2 className="text-7xl font-extrabold token-digital text-brand-cyan select-none">{calledToken.tokenNumber}</h2>
                              <h4 className="text-xl font-bold">{calledToken.customerName}</h4>
                              <span className="text-xs text-slate-400 font-bold uppercase tracking-wider">{calledToken.counter}</span>
                            </div>

                            <div className="flex gap-3 w-full">
                              <button
                                onClick={() => handleCompleteToken(calledToken._id)}
                                className="flex-1 py-3 px-4 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white font-bold text-xs shadow-md transition-all flex items-center justify-center gap-1.5"
                              >
                                <CheckCircle className="w-4 h-4" />
                                Complete
                              </button>
                              <button
                                onClick={() => handleSkipToken(calledToken._id)}
                                className="flex-1 py-3 px-4 rounded-xl bg-rose-500 hover:bg-rose-600 text-white font-bold text-xs shadow-md transition-all flex items-center justify-center gap-1.5"
                              >
                                <RotateCcw className="w-4 h-4" />
                                Skip / Absent
                              </button>
                            </div>
                          </>
                        ) : (
                          <div className="space-y-6 w-full py-6">
                            <Users className="w-12 h-12 text-slate-600 mx-auto" />
                            <div className="space-y-2">
                              <h4 className="text-xl font-bold">No Active Call</h4>
                              <p className="text-xs text-slate-400 max-w-xs mx-auto">Click below to summon the next customer from the waiting list.</p>
                            </div>
                            
                            {/* Counter Selector */}
                            <div className="flex flex-col gap-2 max-w-[200px] mx-auto text-left">
                              <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider pl-1">Assign to Counter</label>
                              <input
                                type="text"
                                value={counterNum}
                                onChange={(e) => setCounterNum(e.target.value)}
                                placeholder="Counter 1"
                                className="px-3 py-2 text-xs font-semibold rounded-lg border border-black/10 dark:border-white/10 bg-slate-100/50 dark:bg-slate-900/40 text-slate-800 dark:text-white focus:outline-none"
                              />
                            </div>

                            <button
                              onClick={handleCallNext}
                              disabled={waitingList.length === 0}
                              className="w-full max-w-[200px] mx-auto py-3 px-6 rounded-xl bg-gradient-to-r from-brand-cyan to-brand-cyan-dark text-white font-bold text-xs shadow-md shadow-brand-cyan/20 hover:shadow-glow-cyan disabled:opacity-40 transition-all flex items-center justify-center gap-1.5"
                            >
                              <Play className="w-4 h-4" />
                              Call Next Token
                            </button>
                          </div>
                        )}
                      </GlassCard>
                    </div>

                    {/* Waiting queue list - 5 Cols */}
                    <div className="md:col-span-5 space-y-4">
                      <h3 className="text-sm font-bold uppercase tracking-wider text-slate-400 pl-1">Waitlist</h3>
                      
                      <GlassCard hoverGlow="purple" className="p-4 flex flex-col justify-start min-h-[300px] max-h-[350px]">
                        <div className="flex-1 overflow-y-auto space-y-2 pr-1">
                          <AnimatePresence>
                            {waitingList.length === 0 ? (
                              <div className="text-center py-16 text-xs text-slate-400 font-medium">
                                No customers waiting.
                              </div>
                            ) : (
                              waitingList.map((token, index) => (
                                <motion.div
                                  key={token._id}
                                  initial={{ opacity: 0, y: 10 }}
                                  animate={{ opacity: 1, y: 0 }}
                                  exit={{ opacity: 0, scale: 0.9 }}
                                  transition={{ delay: index * 0.02 }}
                                  className="flex items-center justify-between p-3 rounded-xl border border-black/5 dark:border-white/5 bg-slate-100/40 dark:bg-slate-900/30"
                                >
                                  <div className="flex items-center gap-2">
                                    <span className="w-7 h-7 rounded-lg bg-brand-purple/10 border border-brand-purple/20 flex items-center justify-center font-bold text-brand-purple text-xs">
                                      {token.tokenNumber}
                                    </span>
                                    <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                                      {token.customerName}
                                    </span>
                                  </div>

                                  <div className="flex gap-1.5">
                                    {/* Call instantly inline */}
                                    <button
                                      onClick={async () => {
                                        try {
                                          const response = await api.post(`/tokens/${token._id}/call`, {
                                            counter: counterNum
                                          });
                                          if (response.data.success) {
                                            addToast(`Called #${token.tokenNumber}`, 'success');
                                            fetchQueueData();
                                          }
                                        } catch (e) {
                                          addToast('Failed to call', 'error');
                                        }
                                      }}
                                      className="p-1 rounded bg-brand-cyan/15 hover:bg-brand-cyan/25 text-brand-cyan text-[10px] font-bold"
                                      title="Call immediately"
                                    >
                                      Call
                                    </button>
                                  </div>
                                </motion.div>
                              ))
                            )}
                          </AnimatePresence>
                        </div>
                      </GlassCard>
                    </div>

                  </div>
                </>
              )}
            </div>

          </div>
        )}

      </div>

      {/* Create Queue Modal */}
      <AnimatePresence>
        {createModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-6 bg-black/60 backdrop-blur-xs">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="max-w-md w-full"
            >
              <GlassCard hoverGlow="purple" className="text-left space-y-6">
                <div className="space-y-1">
                  <h3 className="text-2xl font-bold">Create Department Queue</h3>
                  <p className="text-xs text-slate-400">Add a queue line for your lobby reception or service counters.</p>
                </div>

                <form onSubmit={handleCreateQueue} className="space-y-4">
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-400 uppercase tracking-wider pl-1">Queue Name</label>
                    <input
                      type="text"
                      required
                      value={newQueueName}
                      onChange={(e) => setNewQueueName(e.target.value)}
                      placeholder="e.g. General Checkup, Customer Service"
                      className="w-full px-4 py-3 rounded-xl border border-black/5 dark:border-white/5 bg-slate-100/40 dark:bg-slate-900/30 text-xs focus:outline-none focus:border-brand-purple/50 focus:ring-2 focus:ring-brand-purple/20 transition-all dark:text-white"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-400 uppercase tracking-wider pl-1">Description</label>
                    <textarea
                      value={newQueueDesc}
                      onChange={(e) => setNewQueueDesc(e.target.value)}
                      placeholder="Explain counter services or specific requirements..."
                      rows={3}
                      className="w-full px-4 py-3 rounded-xl border border-black/5 dark:border-white/5 bg-slate-100/40 dark:bg-slate-900/30 text-xs focus:outline-none focus:border-brand-purple/50 focus:ring-2 focus:ring-brand-purple/20 transition-all dark:text-white"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-400 uppercase tracking-wider pl-1">Avg Service Time (mins)</label>
                    <input
                      type="number"
                      required
                      value={newQueueTime}
                      onChange={(e) => setNewQueueTime(parseInt(e.target.value))}
                      className="w-full px-4 py-3 rounded-xl border border-black/5 dark:border-white/5 bg-slate-100/40 dark:bg-slate-900/30 text-xs focus:outline-none focus:border-brand-purple/50 focus:ring-2 focus:ring-brand-purple/20 transition-all dark:text-white"
                    />
                  </div>

                  <div className="flex gap-3 justify-end pt-2">
                    <button
                      type="button"
                      onClick={() => setCreateModalOpen(false)}
                      className="px-5 py-2.5 rounded-xl border border-black/10 dark:border-white/10 text-xs font-bold hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-800 dark:text-slate-300"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-brand-purple to-brand-purple-dark text-white text-xs font-bold shadow-md shadow-brand-purple/15 hover:shadow-glow-purple"
                    >
                      Create
                    </button>
                  </div>
                </form>
              </GlassCard>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Walk-in Guest Modal */}
      <AnimatePresence>
        {walkinModalOpen && selectedQueue && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-6 bg-black/60 backdrop-blur-xs">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="max-w-md w-full"
            >
              <GlassCard hoverGlow="cyan" className="text-left space-y-6">
                <div className="space-y-1">
                  <h3 className="text-2xl font-bold">Issue Walk-in Ticket</h3>
                  <p className="text-xs text-slate-400">Generate a queue token directly for a lobby guest customer.</p>
                </div>

                <form onSubmit={handleAddWalkin} className="space-y-4">
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-400 uppercase tracking-wider pl-1">Customer Name</label>
                    <input
                      type="text"
                      required
                      value={walkinName}
                      onChange={(e) => setWalkinName(e.target.value)}
                      placeholder="e.g. John Smith"
                      className="w-full px-4 py-3 rounded-xl border border-black/5 dark:border-white/5 bg-slate-100/40 dark:bg-slate-900/30 text-xs focus:outline-none focus:border-brand-cyan/50 focus:ring-2 focus:ring-brand-cyan/20 transition-all dark:text-white"
                    />
                  </div>

                  <div className="flex gap-3 justify-end pt-2">
                    <button
                      type="button"
                      onClick={() => setWalkinModalOpen(false)}
                      className="px-5 py-2.5 rounded-xl border border-black/10 dark:border-white/10 text-xs font-bold hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-800 dark:text-slate-300"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-brand-cyan to-brand-cyan-dark text-white text-xs font-bold shadow-md shadow-brand-cyan/15 hover:shadow-glow-cyan"
                    >
                      Add to Line
                    </button>
                  </div>
                </form>
              </GlassCard>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default AdminPanel;
