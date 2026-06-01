import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import { ArrowRight, Users, Clock, ShieldCheck, Tv, Zap, CheckCircle } from 'lucide-react';
import GlassCard from '../components/GlassCard';

const Landing = () => {
  const { isAuthenticated } = useAuth();

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: 0.15 }
    }
  };

  const itemVariants = {
    hidden: { y: 30, opacity: 0 },
    visible: { y: 0, opacity: 1, transition: { type: 'spring', stiffness: 80 } }
  };

  return (
    <div className="relative min-h-[calc(100vh-76px)] overflow-hidden bg-[#f5f7ff] text-slate-800 dark:text-white flex flex-col items-center justify-center py-16 px-6"
      style={{
        backgroundImage: `radial-gradient(circle, #c4b5fd22 1px, transparent 1px)`,
        backgroundSize: '28px 28px'
      }}
    >
        <motion.div
        variants={containerVariants}
        initial="hidden"
        animate="visible"
        className="max-w-6xl mx-auto w-full text-center relative z-10 flex flex-col items-center gap-12"
      >
        {/* Badge */}
        <motion.div
          variants={itemVariants}
          className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full border border-brand-purple/30 bg-brand-purple/5 text-brand-purple dark:text-brand-purple-light text-xs font-semibold uppercase tracking-wider"
        >
          <Zap className="w-3.5 h-3.5 fill-current" />
          Trusted by Modern Businesses
        </motion.div>

        {/* Hero Headline */}
        <motion.div variants={itemVariants} className="max-w-4xl space-y-4">
          <motion.h1
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="text-5xl md:text-6xl lg:text-7xl font-bold tracking-[-0.03em] leading-[1.1] text-slate-900 dark:text-white"
          >
            No More Waiting.
            <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-brand-purple to-brand-cyan">
              Just Flowing Queues.
            </span>
          </motion.h1>
          <p className="text-lg md:text-xl text-slate-500 max-w-lg mx-auto font-normal leading-relaxed">
            QueueFlow replaces chaotic waiting lines with smart digital queues — so your staff stays focused and your customers stay happy.
          </p>
        </motion.div>

        {/* CTA Buttons */}
        <motion.div variants={itemVariants} className="flex flex-col sm:flex-row gap-3 items-center justify-center">
          {isAuthenticated ? (
            <Link
              to="/dashboard"
              className="group flex items-center gap-2 px-7 py-3.5 bg-brand-purple hover:bg-brand-purple-dark text-white rounded-lg font-semibold shadow-md shadow-brand-purple/20 hover:shadow-lg hover:shadow-brand-purple/30 transition-all duration-200"
            >
              Go to Dashboard
              <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform duration-200" />
            </Link>
          ) : (
            <>
              <Link
                to="/register"
                className="group flex items-center gap-2 px-7 py-3.5 bg-brand-purple hover:bg-brand-purple-dark text-white rounded-lg font-semibold shadow-md shadow-brand-purple/20 hover:shadow-lg hover:shadow-brand-purple/30 transition-all duration-200"
              >
                Get Started Free
                <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform duration-200" />
              </Link>
              <Link
                to="/live"
                className="flex items-center gap-2 px-7 py-3.5 rounded-lg border border-slate-200 hover:border-slate-300 bg-white hover:bg-slate-50 text-slate-700 font-semibold transition-all duration-200"
              >
                View Live Screen
              </Link>
            </>
          )}
        </motion.div>

        {/* Trust Bar */}
        <motion.div variants={itemVariants} className="flex flex-col items-center gap-4">
          <p className="text-xs text-slate-400 uppercase tracking-widest font-semibold">Trusted by teams at</p>
          <div className="flex flex-wrap items-center justify-center gap-8">
            {["Apollo Clinic", "CityCare Hospital", "QuickServe Bank", "ZenSpa", "DMV Express"].map((name) => (
              <span key={name} className="text-sm font-semibold text-slate-400 hover:text-slate-600 transition-colors duration-200">
                {name}
              </span>
            ))}
          </div>
          <div className="flex items-center gap-6 pt-2">
            <div className="text-center">
              <p className="text-2xl font-bold text-slate-900">12k+</p>
              <p className="text-xs text-slate-400 font-medium">Customers Served</p>
            </div>
            <div className="w-px h-8 bg-slate-200" />
            <div className="text-center">
              <p className="text-2xl font-bold text-slate-900">98%</p>
              <p className="text-xs text-slate-400 font-medium">Satisfaction Rate</p>
            </div>
            <div className="w-px h-8 bg-slate-200" />
            <div className="text-center">
              <p className="text-2xl font-bold text-slate-900">3 min</p>
              <p className="text-xs text-slate-400 font-medium">Avg Setup Time</p>
            </div>
          </div>
        </motion.div>

        {/* Dashboard Mockup */}
        <motion.div
          variants={itemVariants}
          className="w-full max-w-5xl rounded-3xl overflow-hidden shadow-2xl border border-black/10 dark:border-white/10 bg-slate-100/30 dark:bg-slate-950/20 backdrop-blur-sm p-3"
        >
          <div className="rounded-2xl overflow-hidden bg-slate-950 border border-slate-900 aspect-[16/9] flex flex-col text-left p-6 relative">
            <div className="flex items-center justify-between pb-4 border-b border-slate-900">
              <div className="flex gap-2">
                <div className="w-3 h-3 rounded-full bg-rose-500" />
                <div className="w-3 h-3 rounded-full bg-yellow-500" />
                <div className="w-3 h-3 rounded-full bg-green-500" />
              </div>
              <div className="px-4 py-1 rounded-lg bg-slate-900 text-[10px] font-mono text-slate-500">
                https://queueflow.io/dashboard
              </div>
              <div className="w-6" />
            </div>
            <div className="grid grid-cols-12 gap-6 pt-6 flex-1 text-slate-300">
              <div className="col-span-3 space-y-4 border-r border-slate-900/50 pr-4">
                <div className="h-8 bg-slate-900 rounded-xl w-3/4 animate-pulse" />
                <div className="space-y-2">
                  <div className="h-6 bg-slate-900 rounded-lg w-full" />
                  <div className="h-6 bg-slate-900 rounded-lg w-5/6" />
                  <div className="h-6 bg-slate-900 rounded-lg w-4/5" />
                </div>
              </div>
              <div className="col-span-9 space-y-6">
                <div className="grid grid-cols-3 gap-4">
                  <div className="p-4 rounded-xl bg-slate-900/50 border border-slate-900 space-y-2">
                    <span className="text-[10px] text-slate-500 font-semibold uppercase">Waiting Tokens</span>
                    <h3 className="text-2xl font-bold text-white">12 Customers</h3>
                  </div>
                  <div className="p-4 rounded-xl bg-slate-900/50 border border-slate-900 space-y-2">
                    <span className="text-[10px] text-slate-500 font-semibold uppercase">Avg Wait Time</span>
                    <h3 className="text-2xl font-bold text-white">8.4 mins</h3>
                  </div>
                  <div className="p-4 rounded-xl bg-slate-900/50 border border-slate-900 space-y-2">
                    <span className="text-[10px] text-slate-500 font-semibold uppercase">Queue Status</span>
                    <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 text-xs font-semibold inline-block">Active</span>
                  </div>
                </div>
                <div className="p-5 rounded-2xl bg-gradient-to-r from-brand-purple/10 to-brand-cyan/10 border border-brand-purple/20 flex items-center justify-between">
                  <div className="space-y-1">
                    <span className="text-xs text-brand-purple-light font-bold">Now Calling</span>
                    <h4 className="text-3xl font-extrabold text-white">Token #48</h4>
                    <p className="text-xs text-slate-400">Please proceed to Counter 3</p>
                  </div>
                  <div className="w-16 h-16 rounded-full bg-slate-900 flex items-center justify-center border border-slate-800 animate-bounce">
                    <Clock className="w-6 h-6 text-brand-cyan" />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Feature Cards */}
        <motion.div variants={itemVariants} className="w-full grid grid-cols-1 md:grid-cols-3 gap-4 pt-4">
          <GlassCard hoverGlow="purple" className="flex flex-col gap-3 text-left p-6">
            <div className="w-10 h-10 rounded-lg bg-brand-purple/10 border border-brand-purple/20 flex items-center justify-center text-brand-purple">
              <Users className="w-5 h-5" />
            </div>
            <div className="space-y-1.5">
              <h3 className="text-base font-semibold text-slate-900 dark:text-white">Instant QR Join</h3>
              <p className="text-sm text-slate-500 dark:text-slate-400 leading-relaxed">
                Customers scan a QR code and join the queue instantly — no app, no login, no friction.
              </p>
            </div>
            <div className="flex items-center gap-1.5 text-xs font-medium text-brand-purple">
              <CheckCircle className="w-3.5 h-3.5" />
              Works on any device
            </div>
          </GlassCard>

          <GlassCard hoverGlow="cyan" className="flex flex-col gap-3 text-left p-6">
            <div className="w-10 h-10 rounded-lg bg-brand-cyan/10 border border-brand-cyan/20 flex items-center justify-center text-brand-cyan">
              <Tv className="w-5 h-5" />
            </div>
            <div className="space-y-1.5">
              <h3 className="text-base font-semibold text-slate-900 dark:text-white">Live Display Screen</h3>
              <p className="text-sm text-slate-500 dark:text-slate-400 leading-relaxed">
                Cast a fullscreen token display on any TV — live updates, audio chimes, and voice announcements built in.
              </p>
            </div>
            <div className="flex items-center gap-1.5 text-xs font-medium text-brand-cyan">
              <CheckCircle className="w-3.5 h-3.5" />
              Cast to any screen
            </div>
          </GlassCard>

          <GlassCard hoverGlow="purple" className="flex flex-col gap-3 text-left p-6">
            <div className="w-10 h-10 rounded-lg bg-brand-purple/10 border border-brand-purple/20 flex items-center justify-center text-brand-purple">
              <Clock className="w-5 h-5" />
            </div>
            <div className="space-y-1.5">
              <h3 className="text-base font-semibold text-slate-900 dark:text-white">Smart Wait Estimates</h3>
              <p className="text-sm text-slate-500 dark:text-slate-400 leading-relaxed">
                Real-time wait predictions based on live staff speed — customers always know exactly how long they'll wait.
              </p>
            </div>
            <div className="flex items-center gap-1.5 text-xs font-medium text-brand-purple">
              <CheckCircle className="w-3.5 h-3.5" />
              Updates every 30 seconds
            </div>
          </GlassCard>
        </motion.div>

        {/* How It Works */}
        <motion.div variants={itemVariants} className="w-full pt-8 border-t border-slate-200/80">
          <p className="text-xs text-slate-400 uppercase tracking-widest font-semibold text-center mb-8">
            Up and running in 3 steps
          </p>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 relative">
            <div className="hidden md:block absolute top-5 left-1/4 right-1/4 h-px bg-gradient-to-r from-brand-purple/30 via-brand-cyan/30 to-brand-purple/30" />
            {[
              { step: "01", title: "Create your Queue", desc: "Set up a queue in under 2 minutes. Name it, configure counters, and you're live.", icon: <Zap className="w-4 h-4" /> },
              { step: "02", title: "Share your QR Code", desc: "Print or display your QR code. Customers scan and join instantly from their phone.", icon: <Users className="w-4 h-4" /> },
              { step: "03", title: "Manage in Real Time", desc: "Call tokens, track wait times, and monitor your queue live from the dashboard.", icon: <ShieldCheck className="w-4 h-4" /> },
            ].map(({ step, title, desc, icon }) => (
              <div key={step} className="flex flex-col items-center text-center gap-3 relative">
                <div className="w-10 h-10 rounded-full bg-white border border-slate-200 shadow-sm flex items-center justify-center text-brand-purple z-10">
                  {icon}
                </div>
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Step {step}</span>
                <h4 className="text-sm font-semibold text-slate-900">{title}</h4>
                <p className="text-sm text-slate-500 leading-relaxed max-w-[220px]">{desc}</p>
              </div>
            ))}
          </div>
        </motion.div>

        {/* Bottom CTA */}
        <motion.div variants={itemVariants} className="w-full pt-8 pb-2 flex flex-col items-center gap-4">
          <h3 className="text-xl font-semibold text-slate-900">Ready to eliminate waiting chaos?</h3>
          <p className="text-sm text-slate-500">Join 500+ businesses already using QueueFlow.</p>
          <Link
            to="/register"
            className="group flex items-center gap-2 px-7 py-3.5 bg-brand-purple hover:bg-brand-purple-dark text-white rounded-lg font-semibold shadow-md shadow-brand-purple/20 hover:shadow-lg hover:shadow-brand-purple/30 transition-all duration-200"
          >
            Start for Free Today
            <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform duration-200" />
          </Link>
          <p className="text-xs text-slate-400">No credit card required · Cancel anytime</p>
        </motion.div>

      </motion.div>
    </div>
  );
};

export default Landing;