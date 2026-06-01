import React, { useState, useEffect, useRef } from 'react';
import { useSocket } from '../context/SocketContext';
import api from '../config/api';
import { Tv, Volume2, Users, AlertCircle } from 'lucide-react';
import GlassCard from '../components/GlassCard';
import { motion, AnimatePresence } from 'framer-motion';

const LiveQueue = () => {
  const { socket, joinQueueRoom, leaveQueueRoom } = useSocket();
  
  const [queues, setQueues] = useState([]);
  const [selectedQueueId, setSelectedQueueId] = useState('');
  const [activeToken, setActiveToken] = useState(null);
  const [waitingTokens, setWaitingTokens] = useState([]);
  const [loading, setLoading] = useState(true);
  const [voiceEnabled, setVoiceEnabled] = useState(true);

  const prevTokenIdRef = useRef(null);

  // Fetch list of queues
  useEffect(() => {
    const fetchQueues = async () => {
      try {
        const response = await api.get('/queues');
        if (response.data.success && response.data.data.length > 0) {
          setQueues(response.data.data);
          setSelectedQueueId(response.data.data[0]._id);
        }
      } catch (error) {
        console.error('Error fetching queues for display:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchQueues();
  }, []);

  // Fetch token list for chosen queue
  const fetchQueueTokens = async (queueId) => {
    if (!queueId) return;
    try {
      const response = await api.get(`/tokens/queue/${queueId}`);
      if (response.data.success) {
        const tokens = response.data.data;
        const called = tokens.find(t => t.status === 'called');
        const waiting = tokens.filter(t => t.status === 'waiting');
        
        setActiveToken(called || null);
        setWaitingTokens(waiting);

        // Announce token if it has changed
        if (called && called._id !== prevTokenIdRef.current) {
          prevTokenIdRef.current = called._id;
          triggerVoiceAnnouncement(called);
        }
      }
    } catch (error) {
      console.error('Error fetching queue tokens:', error);
    }
  };

  // Trigger audio chime and vocal speech synthesis
  const triggerVoiceAnnouncement = (token) => {
    if (!voiceEnabled) return;

    try {
      // 1. Play chime sound
      const chime = new Audio('https://assets.mixkit.co/active_storage/sfx/2869/2869-84.wav');
      chime.volume = 0.4;
      chime.play();

      // 2. Play vocal message after chime ends
      setTimeout(() => {
        const message = `Token number ${token.tokenNumber}, ${token.customerName}, please proceed to ${token.counter || 'Counter 1'}.`;
        const utterance = new SpeechSynthesisUtterance(message);
        utterance.rate = 0.9; // Slightly slower for clarity
        
        // Find a suitable english voice
        const voices = window.speechSynthesis.getVoices();
        const engVoice = voices.find(v => v.lang.includes('en-')) || voices[0];
        if (engVoice) utterance.voice = engVoice;

        window.speechSynthesis.speak(utterance);
      }, 800);
    } catch (error) {
      console.error('Audio broadcast blocked by browser policy:', error);
    }
  };

  // Join socket room and handle updates
  useEffect(() => {
    if (!selectedQueueId) return;
    
    // Subscribe to socket room
    joinQueueRoom(selectedQueueId);
    fetchQueueTokens(selectedQueueId);

    // Populate voices for speech synthesis
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.getVoices();
    }

    return () => {
      leaveQueueRoom(selectedQueueId);
    };
  }, [selectedQueueId]);

  // Listen for real-time ticket events
  useEffect(() => {
    if (!socket || !selectedQueueId) return;

    const handleSocketUpdate = () => {
      fetchQueueTokens(selectedQueueId);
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
  }, [socket, selectedQueueId]);

  if (loading) {
    return (
      <div className="min-h-[calc(100vh-76px)] bg-background-dark text-white flex items-center justify-center">
        <div className="w-12 h-12 border-4 border-brand-purple border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="relative min-h-[calc(100vh-76px)] bg-background-light dark:bg-background-dark text-slate-800 dark:text-white p-6 md:p-12 overflow-hidden flex flex-col justify-between">
      
      {/* Background Blobs */}
      <div className="absolute top-10 left-10 w-[400px] h-[400px] rounded-full bg-blob-purple filter blur-[150px] pointer-events-none opacity-40 dark:opacity-20" />
      <div className="absolute bottom-10 right-10 w-[400px] h-[400px] rounded-full bg-blob-cyan filter blur-[150px] pointer-events-none opacity-40 dark:opacity-15" />

      <div className="max-w-7xl mx-auto w-full space-y-8 relative z-10 flex-1 flex flex-col">
        
        {/* Header Controls */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200/50 dark:border-slate-800/80 pb-6">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-brand-purple to-brand-cyan flex items-center justify-center text-white shadow-md">
              <Tv className="w-5.5 h-5.5" />
            </div>
            <div>
              <h1 className="text-2xl font-extrabold tracking-tight">Queue Signage Display</h1>
              <p className="text-xs text-slate-400 font-medium">Broadcasts active calls and chime alerts to patients/customers</p>
            </div>
          </div>

          <div className="flex items-center gap-4">
            {/* Voice Announcement Toggle */}
            <button
              onClick={() => setVoiceEnabled(!voiceEnabled)}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold border transition-colors ${
                voiceEnabled
                  ? 'border-brand-cyan/30 bg-brand-cyan/10 text-brand-cyan'
                  : 'border-slate-200 dark:border-slate-800 text-slate-400 bg-slate-100/30 dark:bg-slate-900/30'
              }`}
            >
              <Volume2 className="w-4 h-4" />
              {voiceEnabled ? 'Audio On' : 'Audio Muted'}
            </button>

            {/* Queue Selector */}
            <select
              value={selectedQueueId}
              onChange={(e) => setSelectedQueueId(e.target.value)}
              className="px-4 py-2 text-xs font-semibold rounded-xl border border-black/10 dark:border-white/10 bg-white dark:bg-slate-900 text-slate-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-brand-purple/20 transition-all cursor-pointer"
            >
              {queues.map(q => (
                <option key={q._id} value={q._id}>{q.name}</option>
              ))}
            </select>
          </div>
        </div>

        {queues.length === 0 ? (
          <div className="flex-1 flex flex-col items-center justify-center text-center py-20">
            <AlertCircle className="w-12 h-12 text-slate-600 mb-4" />
            <h2 className="text-xl font-bold">No Active Queues</h2>
            <p className="text-sm text-slate-400 max-w-sm mt-1">
              Please create a department queue in the admin panel to view the live dashboard.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 flex-1 items-stretch">
            
            {/* Big Called Token Card (Left / 7 Cols) */}
            <div className="lg:col-span-7 flex flex-col justify-center">
              <AnimatePresence mode="wait">
                {activeToken ? (
                  <motion.div
                    key={activeToken._id}
                    initial={{ scale: 0.95, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    exit={{ scale: 0.95, opacity: 0 }}
                    transition={{ type: 'spring', stiffness: 200, damping: 25 }}
                  >
                    <GlassCard hoverGlow="cyan" className="p-12 text-center flex flex-col items-center justify-center space-y-8 min-h-[400px]">
                      <span className="px-4 py-1.5 rounded-full bg-brand-cyan/15 text-brand-cyan border border-brand-cyan/20 text-xs font-bold uppercase tracking-wider animate-pulse">
                        Now Calling
                      </span>
                      
                      <div className="space-y-2">
                        <h2 className="text-[120px] leading-none text-brand-cyan token-digital select-none">
                          {activeToken.tokenNumber}
                        </h2>
                        <h4 className="text-3xl font-extrabold tracking-tight mt-2">
                          {activeToken.customerName}
                        </h4>
                      </div>

                      <div className="w-full max-w-sm py-4 px-6 rounded-2xl bg-slate-900/60 border border-slate-800 shadow-inner flex items-center justify-center gap-2">
                        <span className="text-xs text-slate-500 font-bold uppercase">Proceed to:</span>
                        <span className="text-xl font-black text-brand-purple-light uppercase tracking-wide">
                          {activeToken.counter || 'Counter 1'}
                        </span>
                      </div>
                    </GlassCard>
                  </motion.div>
                ) : (
                  <GlassCard hoverGlow="purple" className="p-12 text-center flex flex-col items-center justify-center space-y-4 min-h-[400px]">
                    <Users className="w-12 h-12 text-brand-purple animate-pulse" />
                    <h3 className="text-2xl font-bold">No Token Called Yet</h3>
                    <p className="text-sm text-slate-400 max-w-xs">
                      The queue administrator has not summoned the next client. Please wait patiently.
                    </p>
                  </GlassCard>
                )}
              </AnimatePresence>
            </div>

            {/* Upcoming Tokens List (Right / 5 Cols) */}
            <div className="lg:col-span-5 flex flex-col">
              <GlassCard hoverGlow="purple" className="flex-1 flex flex-col justify-start p-6 space-y-6">
                <div className="flex items-center justify-between border-b border-slate-200/50 dark:border-slate-800/80 pb-4">
                  <h3 className="text-lg font-bold flex items-center gap-2">
                    <Users className="w-5 h-5 text-brand-purple" />
                    Waiting List
                  </h3>
                  <span className="px-2.5 py-0.5 rounded-full bg-slate-100 dark:bg-slate-900 border border-black/5 dark:border-white/5 text-xs font-semibold text-slate-400">
                    {waitingTokens.length} waiting
                  </span>
                </div>

                <div className="flex-1 overflow-y-auto max-h-[350px] space-y-3 pr-1">
                  <AnimatePresence>
                    {waitingTokens.length === 0 ? (
                      <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        className="text-center py-12 text-slate-400 font-medium text-sm"
                      >
                        Queue is currently empty.
                      </motion.div>
                    ) : (
                      waitingTokens.map((token, index) => (
                        <motion.div
                          key={token._id}
                          initial={{ opacity: 0, x: 20 }}
                          animate={{ opacity: 1, x: 0 }}
                          exit={{ opacity: 0, x: -20 }}
                          transition={{ delay: index * 0.05 }}
                          className="flex items-center justify-between p-4 rounded-xl border border-black/5 dark:border-white/5 bg-slate-100/30 dark:bg-slate-900/30 hover:bg-slate-100/50 dark:hover:bg-slate-900/50 transition-colors"
                        >
                          <div className="flex items-center gap-3">
                            <div className="w-9 h-9 rounded-lg bg-brand-purple/10 border border-brand-purple/20 flex items-center justify-center font-bold text-brand-purple-light">
                              {token.tokenNumber}
                            </div>
                            <span className="font-semibold text-slate-700 dark:text-slate-300">
                              {token.customerName}
                            </span>
                          </div>
                          
                          <span className="text-[10px] text-slate-400 uppercase font-bold tracking-wider">
                            Waiting
                          </span>
                        </motion.div>
                      ))
                    )}
                  </AnimatePresence>
                </div>
              </GlassCard>
            </div>

          </div>
        )}

      </div>
    </div>
  );
};

export default LiveQueue;
