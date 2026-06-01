import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useSocket } from '../context/SocketContext';
import { useToast } from '../context/ToastContext';
import api from '../config/api';
import { Users, Clock, AlertTriangle, ArrowRight, CheckCircle, Ticket, LogOut } from 'lucide-react';
import GlassCard from '../components/GlassCard';
import QueueSkeleton from '../components/QueueSkeleton';
import { motion, AnimatePresence } from 'framer-motion';

const UserDashboard = () => {
  const { user } = useAuth();
  const { joinQueueRoom, leaveQueueRoom, socket, connected } = useSocket();
  const { addToast } = useToast();

  const [queues, setQueues] = useState([]);
  const [myTokens, setMyTokens] = useState([]);
  const [loading, setLoading] = useState(true);
  const [joinModalOpen, setJoinModalOpen] = useState(false);
  const [selectedQueue, setSelectedQueue] = useState(null);
  const [guestName, setGuestName] = useState(user?.name || '');
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [selectedSalon, setSelectedSalon] = useState(null);
  const [selectedService, setSelectedService] = useState(null);
  const salonServices = {
  lemon: [
    { name: "Haircut", price: "₹200" },
    { name: "Beard Trim", price: "₹100" },
    { name: "Hair Spa", price: "₹800" },
    { name: "Facial", price: "₹600" }
  ],

  glow: [
    { name: "Haircut", price: "₹250" },
    { name: "Facial", price: "₹700" },
    { name: "Cleanup", price: "₹500" }
  ],

  urban: [
    { name: "Haircut", price: "₹180" },
    { name: "Beard Trim", price: "₹120" }
  ],

  style: [
    { name: "Haircut", price: "₹220" },
    { name: "Hair Coloring", price: "₹1200" },
    { name: "Hair Spa", price: "₹900" }
  ]
};
const [selectedSlot, setSelectedSlot] = useState(null);

  const fetchDashboardData = async () => {
    try {
      const [queuesRes, tokensRes] = await Promise.all([
        api.get('/queues'),
        api.get('/tokens/my-tokens')
      ]);
      if (queuesRes.data.success) setQueues(queuesRes.data.data);
      if (tokensRes.data.success) {
        const activeTokens = tokensRes.data.data.filter(t =>
          ['waiting', 'called', 'serving'].includes(t.status)
        );
        setMyTokens(activeTokens);
        activeTokens.forEach(t => joinQueueRoom(t.queue._id));
      }
    } catch (error) {
      addToast('Failed to load dashboard data', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
    return () => { myTokens.forEach(t => leaveQueueRoom(t.queue._id)); };
  }, []);

  useEffect(() => {
    if (!socket) return;
    const handleQueueUpdate = () => fetchDashboardData();
    const handleTokenCalled = (token) => {
      const isMyToken = myTokens.some(t => t._id === token._id);
      if (isMyToken || token.user === user?._id) {
        addToast(`Your Turn! Proceed to ${token.counter || 'Counter 1'}`, 'success', 8000);
        try {
          const audio = new Audio('https://assets.mixkit.co/active_storage/sfx/2869/2869-84.wav');
          audio.volume = 0.5;
          audio.play();
        } catch (e) {}
      }
      fetchDashboardData();
    };
    socket.on('token_joined', handleQueueUpdate);
    socket.on('token_called', handleTokenCalled);
    socket.on('token_completed', handleQueueUpdate);
    socket.on('token_skipped', handleQueueUpdate);
    socket.on('queue_status_changed', handleQueueUpdate);
    return () => {
      socket.off('token_joined', handleQueueUpdate);
      socket.off('token_called', handleTokenCalled);
      socket.off('token_completed', handleQueueUpdate);
      socket.off('token_skipped', handleQueueUpdate);
      socket.off('queue_status_changed', handleQueueUpdate);
    };
  }, [socket, myTokens]);

  const openJoinModal = (queue) => {
    setSelectedQueue(queue);
    setGuestName(user?.name || '');
    setJoinModalOpen(true);
  };

  const handleJoinQueue = async (e) => {
    e.preventDefault();
    if (!selectedQueue) return;
    try {
      const response = await api.post('/tokens/join', {
        queueId: selectedQueue._id,
        customerName: guestName
      });
      if (response.data.success) {
        addToast(`Joined! Your Token is #${response.data.data.tokenNumber}`, 'success');
        joinQueueRoom(selectedQueue._id);
        fetchDashboardData();
        setJoinModalOpen(false);
      }
    } catch (error) {
      addToast(error.response?.data?.message || 'Failed to join queue', 'error');
    }
  };

  return (
    <div
      className="relative min-h-[calc(100vh-76px)] bg-[#f5f7ff] dark:bg-background-dark text-slate-800 dark:text-white p-6 md:p-10"
      style={{
        backgroundImage: `radial-gradient(circle, #c4b5fd22 1px, transparent 1px)`,
        backgroundSize: '28px 28px'
      }}
    >
      <div className="max-w-7xl mx-auto space-y-8 relative z-10">

        {/* Page Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-2">
          <div className="space-y-1">
            <p className="text-xs text-slate-400 uppercase tracking-widest font-semibold">
              Welcome back, {user?.name}
            </p>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
  Find Services Near You
</h1>
<p className="text-slate-500 mt-1">
  Choose a category to discover nearby businesses and book your slot.
</p>
          </div>
          <div className={`self-start flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold ${
            connected
              ? 'bg-emerald-500/10 text-emerald-600 border border-emerald-500/20'
              : 'bg-rose-500/10 text-rose-500 border border-rose-500/20 animate-pulse'
          }`}>
            <span className={`w-1.5 h-1.5 rounded-full ${connected ? 'bg-emerald-500' : 'bg-rose-500'}`} />
            {connected ? 'Live Updates Active' : 'Reconnecting...'}
          </div>
        </div>
{/* Category Selection */}
<div className="space-y-4">
  <h2 className="text-sm font-semibold text-slate-500 uppercase tracking-widest">
    Choose a Category
  </h2>

  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
    
    <GlassCard
  onClick={() => setSelectedCategory('salon')}
  className="p-6 text-center cursor-pointer hover:scale-105 transition-all duration-300"
>
      <div className="text-4xl mb-3">💇</div>
      <h3 className="font-semibold text-slate-900 dark:text-white">
        Salon
      </h3>
      <p className="text-xs text-slate-500 mt-1">
        Haircut, Spa, Beard
      </p>
    </GlassCard>

    <GlassCard className="p-6 text-center cursor-pointer hover:scale-105 transition-all duration-300">
      <div className="text-4xl mb-3">🏥</div>
      <h3 className="font-semibold text-slate-900 dark:text-white">
        Clinic
      </h3>
      <p className="text-xs text-slate-500 mt-1">
        Doctors & Checkups
      </p>
    </GlassCard>

    <GlassCard className="p-6 text-center cursor-pointer hover:scale-105 transition-all duration-300">
      <div className="text-4xl mb-3">💄</div>
      <h3 className="font-semibold text-slate-900 dark:text-white">
        Beauty Parlour
      </h3>
      <p className="text-xs text-slate-500 mt-1">
        Facial & Makeup
      </p>
    </GlassCard>

    <GlassCard className="p-6 text-center cursor-pointer hover:scale-105 transition-all duration-300">
      <div className="text-4xl mb-3">🚗</div>
      <h3 className="font-semibold text-slate-900 dark:text-white">
        Service Center
      </h3>
      <p className="text-xs text-slate-500 mt-1">
        Vehicle Services
      </p>
    </GlassCard>

  </div>
</div>
        {/* Active Tickets */}
        {myTokens.length > 0 && (
          <div className="space-y-3">
            <h2 className="text-sm font-semibold text-slate-500 uppercase tracking-widest flex items-center gap-2">
              <Ticket className="w-4 h-4 text-brand-purple" />
              My Active Tickets
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {myTokens.map((token) => (
                <GlassCard
                  key={token._id}
                  hoverGlow={token.status === 'called' ? 'cyan' : 'purple'}
                  className={`relative overflow-hidden ${
                    token.status === 'called' ? 'ring-2 ring-brand-cyan/40' : ''
                  }`}
                >
                  {token.status === 'called' && (
                    <div className="absolute top-0 right-0 px-3 py-1 bg-brand-cyan text-white text-[10px] font-bold uppercase tracking-wider rounded-bl-lg flex items-center gap-1 animate-pulse">
                      <Clock className="w-3 h-3" />
                      Calling Now
                    </div>
                  )}
                  <div className="flex items-start justify-between gap-4">
                    <div className="space-y-3">
                      <div>
                        <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">Queue</span>
                        <h3 className="text-lg font-bold text-slate-900 dark:text-white">{token.queue?.name}</h3>
                      </div>
                      <div className="flex items-center gap-4">
                        <div>
                          <span className="text-[10px] text-slate-400 font-medium block">Position</span>
                          {token.status === 'called' ? (
                            <span className="text-sm font-bold text-brand-cyan">At Counter</span>
                          ) : (
                            <span className="text-sm font-bold text-slate-500">In Queue</span>
                          )}
                        </div>
                        <div>
                          <span className="text-[10px] text-slate-400 font-medium block">Avg Time</span>
                          <span className="text-sm font-bold text-slate-500">
                            {token.queue?.averageServiceTime || 10} mins
                          </span>
                        </div>
                      </div>
                    </div>
                    <div className="flex flex-col items-center justify-center px-5 py-3 rounded-xl bg-slate-100 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 min-w-[90px]">
                      <span className="text-[10px] text-slate-400 font-bold uppercase">Token</span>
                      <span className={`text-4xl font-extrabold ${
                        token.status === 'called' ? 'text-brand-cyan' : 'text-brand-purple'
                      }`}>
                        {token.tokenNumber}
                      </span>
                    </div>
                  </div>
                  {token.status === 'called' && (
                    <div className="mt-4 pt-3 border-t border-brand-cyan/20 text-xs font-semibold text-brand-cyan flex items-center gap-1.5">
                      <CheckCircle className="w-3.5 h-3.5" />
                      Please proceed to {token.counter || 'Counter 1'} immediately.
                    </div>
                  )}
                </GlassCard>
              ))}
            </div>
          </div>
        )}
{selectedCategory === 'salon' && (
  <div className="space-y-4">
    <h2 className="text-sm font-semibold text-slate-500 uppercase tracking-widest">
      Nearby Salons
    </h2>

    <div className="grid md:grid-cols-3 gap-4">
      <GlassCard
  onClick={() => setSelectedSalon('glow')}
  className="p-5 cursor-pointer hover:scale-105 transition-all"
>
  <h3 className="font-bold text-lg">Glow Salon</h3>
  <p className="text-sm text-slate-500">⭐ 4.8 • 📍 0.8 km</p>
</GlassCard>
<GlassCard
  onClick={() => setSelectedSalon('urban')}
  className="p-5 cursor-pointer hover:scale-105 transition-all"
>
  <h3 className="font-bold text-lg">Urban Cuts</h3>
  <p className="text-sm text-slate-500">⭐ 4.7 • 📍 1.2 km</p>
</GlassCard>
<GlassCard
  onClick={() => setSelectedSalon('lemon')}
  className="p-5 cursor-pointer hover:scale-105 transition-all"
>
  <h3 className="font-bold text-lg">🍋 Lemon Salon</h3>
  <p className="text-sm text-slate-500">⭐ 4.9 • 📍 0.5 km</p>
</GlassCard>

      <GlassCard
  onClick={() => setSelectedSalon('style')}
  className="p-5 cursor-pointer hover:scale-105 transition-all"
>
  <h3 className="font-bold text-lg">Style Studio</h3>
  <p className="text-sm text-slate-500">⭐ 4.6 • 📍 1.5 km</p>
</GlassCard>
    </div>
  </div>
)}
{selectedSalon && (
  <GlassCard className="p-6">
    <h2 className="text-lg font-bold mb-4">
  {selectedSalon === 'lemon' && ' Lemon Salon Services'}
  {selectedSalon === 'glow' && ' Glow Salon Services'}
  {selectedSalon === 'urban' && ' Urban Cuts Services'}
  {selectedSalon === 'style' && ' Style Studio Services'}
</h2>

    <div className="grid md:grid-cols-2 gap-4">
     {salonServices[selectedSalon]?.map((service, index) => (
 <div
  key={index}
  onClick={() => setSelectedService(service)}
  className="p-4 border rounded-xl cursor-pointer hover:scale-105 transition-all"
>
    <>
  <h3 className="font-semibold">{service.name}</h3>
  <p className="text-sm text-slate-500">{service.price}</p>
</>
  </div>
))}
    </div>
  </GlassCard>
)}{selectedService && (
  <GlassCard className="p-6">
    <h2 className="text-lg font-bold mb-4">
      Available Slots for {selectedService.name}
    </h2>

    <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
  {[
    "10:00 AM - 11:00 AM",
    "11:00 AM - 12:00 PM",
    "12:00 PM - 01:00 PM",
    "01:00 PM - 02:00 PM",
    "02:00 PM - 03:00 PM",
    "03:00 PM - 04:00 PM",
    "04:00 PM - 05:00 PM",
    "05:00 PM - 06:00 PM"
  ].map((slot) => (
    <button
      key={slot}
      onClick={() => setSelectedSlot(slot)}
      className={`p-3 rounded-xl border transition-all ${
        selectedSlot === slot
          ? "bg-brand-purple text-white"
          : "hover:bg-slate-100"
      }`}
    >
      {slot}
    </button>
  ))}
</div>
  </GlassCard>
)}

{selectedSlot && (
  <GlassCard className="p-6">
    <h2 className="text-lg font-bold mb-4">
      Booking Preview
    </h2>

    <div className="space-y-2">
      <p><strong>Salon:</strong> {selectedSalon}</p>
      <p><strong>Service:</strong> {selectedService?.name}</p>
      <p><strong>Price:</strong> {selectedService?.price}</p>
      <p><strong>Slot:</strong> {selectedSlot}</p>
    </div>

    <button
      className="mt-4 px-5 py-3 rounded-xl bg-brand-purple text-white font-semibold"
    >
      Confirm Booking
    </button>
  </GlassCard>
)}

        {/* Available Queues */}
        <div className="space-y-3">
          <h2 className="text-sm font-semibold text-slate-500 uppercase tracking-widest flex items-center gap-2">
            <Users className="w-4 h-4 text-brand-cyan" />
            Available Queues
          </h2>

          {loading ? (
            <QueueSkeleton type="card" count={3} />
          ) : queues.length === 0 ? (
            <div className="text-center py-16 border border-dashed border-slate-200 dark:border-slate-800 rounded-xl">
              <AlertTriangle className="w-7 h-7 text-slate-300 dark:text-slate-600 mx-auto mb-3" />
              <p className="text-sm text-slate-400 font-medium">No queues available at the moment</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {queues.map((queue) => {
                const isJoined = myTokens.some(t => t.queue?._id === queue._id);
                const isPaused = queue.status === 'paused';
                return (
                  <GlassCard
                    key={queue._id}
                    hoverGlow={isPaused ? 'purple' : 'cyan'}
                    className="flex flex-col justify-between h-full space-y-4"
                  >
                    <div className="space-y-3">
                      <div className="flex items-start justify-between">
                        <div className="w-10 h-10 rounded-lg bg-brand-purple/10 border border-brand-purple/20 flex items-center justify-center">
                          <Ticket className="w-5 h-5 text-brand-purple" />
                        </div>
                        <span className={`px-2.5 py-0.5 rounded-full text-xs font-semibold border ${
                          isPaused
                            ? 'bg-rose-500/10 text-rose-500 border-rose-500/20'
                            : 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20'
                        }`}>
                          {isPaused ? 'Paused' : 'Active'}
                        </span>
                      </div>
                      <div className="space-y-1">
                        <h3 className="text-base font-semibold text-slate-900 dark:text-white tracking-tight">
                          {queue.name}
                        </h3>
                        <p className="text-sm text-slate-400 line-clamp-2">
                          {queue.description || 'No description provided.'}
                        </p>
                      </div>
                    </div>

                    <div className="pt-3 border-t border-slate-200/60 dark:border-slate-800/80 flex items-center justify-between gap-4">
                      <div className="flex items-center gap-1.5 text-xs text-slate-400 font-medium">
                        <Clock className="w-3.5 h-3.5" />
                        ~{queue.averageServiceTime || 10} mins/ticket
                      </div>
                      <button
                        onClick={() => openJoinModal(queue)}
                        disabled={isJoined || isPaused}
                        className={`flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-lg transition-all duration-200 ${
                          isJoined
                            ? 'bg-slate-100 dark:bg-slate-800 text-slate-400 cursor-not-allowed'
                            : isPaused
                            ? 'bg-rose-500/5 text-rose-400 border border-rose-500/10 cursor-not-allowed'
                            : 'bg-brand-purple hover:bg-brand-purple-dark text-white shadow-sm shadow-brand-purple/20'
                        }`}
                      >
                        {isJoined ? 'Joined ✓' : isPaused ? 'Paused' : (
                          <>Join Queue <ArrowRight className="w-3 h-3" /></>
                        )}
                      </button>
                    </div>
                  </GlassCard>
                );
              })}
            </div>
          )}
        </div>

      </div>

      {/* Join Modal */}
      <AnimatePresence>
        {joinModalOpen && selectedQueue && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-6 bg-black/50 backdrop-blur-sm">
            <motion.div
              initial={{ scale: 0.96, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.96, opacity: 0 }}
              transition={{ duration: 0.15 }}
              className="max-w-md w-full"
            >
              <GlassCard hoverGlow="cyan" className="text-left space-y-5">
                <div className="space-y-1">
                  <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                    Join {selectedQueue.name}
                  </h3>
                  <p className="text-sm text-slate-400">
                    Confirm your name to get a live queue token.
                  </p>
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
                    Your Name
                  </label>
                  <input
                    type="text"
                    required
                    value={guestName}
                    onChange={(e) => setGuestName(e.target.value)}
                    placeholder="Enter your name"
                    className="w-full px-4 py-2.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/50 text-sm focus:outline-none focus:border-brand-purple/50 focus:ring-2 focus:ring-brand-purple/20 transition-all text-slate-800 dark:text-white"
                  />
                </div>
                <div className="flex gap-2 justify-end pt-1">
                  <button
                    type="button"
                    onClick={() => setJoinModalOpen(false)}
                    className="px-4 py-2 rounded-lg border border-slate-200 dark:border-slate-800 text-sm font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleJoinQueue}
                    className="px-4 py-2 rounded-lg bg-brand-purple hover:bg-brand-purple-dark text-white text-sm font-semibold shadow-sm shadow-brand-purple/20 transition-all duration-200"
                  >
                    Confirm & Join
                  </button>
                </div>
              </GlassCard>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default UserDashboard;