import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useSocket } from '../context/SocketContext';
import { useToast } from '../context/ToastContext';
import api from '../config/api';
import {
  Users, Clock, AlertTriangle, ArrowRight, CheckCircle,
  Ticket, Scissors, Stethoscope, HeartPulse, Pill, Syringe,
  Scan, Smile, Eye, Sparkles, Car, ChevronRight, X,
  UtensilsCrossed, Coffee, Pizza, Salad, Wine, IceCream,
  Wrench, Fuel, Wind, Settings2, ShieldCheck, Bike, CalendarCheck
} from 'lucide-react';
import GlassCard from '../components/GlassCard';
import QueueSkeleton from '../components/QueueSkeleton';
import { motion, AnimatePresence } from 'framer-motion';

// ─── Data ────────────────────────────────────────────────────────────────────

const CATEGORIES = [
  { id: 'salon',      label: 'Salon',          sub: 'Haircut, Spa, Beard',   icon: Scissors        },
  { id: 'hospital',   label: 'Hospital',        sub: 'Doctors & Checkups',    icon: Stethoscope     },
  { id: 'beauty',     label: 'Beauty Parlour',  sub: 'Facial & Makeup',       icon: Sparkles        },
  { id: 'restaurant', label: 'Restaurant',      sub: 'Dine-in, Takeaway',     icon: UtensilsCrossed },
  { id: 'service',    label: 'Service Center',  sub: 'Car & Bike Services',   icon: Car             },
];

const SALONS = [
  { id: 'glow',  name: 'Glow Salon',    rating: '4.8', dist: '0.8 km' },
  { id: 'urban', name: 'Urban Cuts',    rating: '4.7', dist: '1.2 km' },
  { id: 'lemon', name: 'Lemon Salon',   rating: '4.9', dist: '0.5 km' },
  { id: 'style', name: 'Style Studio',  rating: '4.6', dist: '1.5 km' },
];

const SALON_SERVICES = {
  lemon: [
    { name: 'Haircut',    price: '₹200', duration: '30 min', icon: Scissors },
    { name: 'Beard Trim', price: '₹100', duration: '15 min', icon: Scissors },
    { name: 'Hair Spa',   price: '₹800', duration: '60 min', icon: Sparkles },
    { name: 'Facial',     price: '₹600', duration: '45 min', icon: Sparkles },
  ],
  glow: [
    { name: 'Haircut',  price: '₹250', duration: '30 min', icon: Scissors },
    { name: 'Facial',   price: '₹700', duration: '45 min', icon: Sparkles },
    { name: 'Cleanup',  price: '₹500', duration: '40 min', icon: Sparkles },
  ],
  urban: [
    { name: 'Haircut',    price: '₹180', duration: '30 min', icon: Scissors },
    { name: 'Beard Trim', price: '₹120', duration: '15 min', icon: Scissors },
  ],
  style: [
    { name: 'Haircut',       price: '₹220',  duration: '30 min', icon: Scissors },
    { name: 'Hair Coloring', price: '₹1200', duration: '90 min', icon: Sparkles },
    { name: 'Hair Spa',      price: '₹900',  duration: '60 min', icon: Sparkles },
  ],
};

const HOSPITALS = [
  { id: 'city',    name: 'City Care Hospital', rating: '4.8', dist: '1.2 km' },
  { id: 'apollo',  name: 'Apollo Clinic',      rating: '4.9', dist: '0.8 km' },
  { id: 'medplus', name: 'MedPlus Health',     rating: '4.6', dist: '2.0 km' },
  { id: 'sunrise', name: 'Sunrise Hospital',   rating: '4.7', dist: '1.5 km' },
];

const HOSPITAL_SERVICES = {
  city: [
    { name: 'Doctor Consultation', price: '₹300', duration: '20 min', icon: Stethoscope },
    { name: 'Health Checkup',      price: '₹800', duration: '60 min', icon: HeartPulse  },
    { name: 'Pharmacy',            price: '₹0',   duration: '10 min', icon: Pill        },
    { name: 'Vaccination',         price: '₹200', duration: '15 min', icon: Syringe     },
    { name: 'Radiology / X-Ray',   price: '₹500', duration: '30 min', icon: Scan        },
    { name: 'Dental Checkup',      price: '₹400', duration: '30 min', icon: Smile       },
    { name: 'Eye Care',            price: '₹350', duration: '25 min', icon: Eye         },
  ],
  apollo: [
    { name: 'Doctor Consultation', price: '₹500',  duration: '20 min', icon: Stethoscope },
    { name: 'Health Checkup',      price: '₹1200', duration: '90 min', icon: HeartPulse  },
    { name: 'Vaccination',         price: '₹300',  duration: '15 min', icon: Syringe     },
    { name: 'Eye Care',            price: '₹450',  duration: '25 min', icon: Eye         },
  ],
  medplus: [
    { name: 'Doctor Consultation', price: '₹250', duration: '20 min', icon: Stethoscope },
    { name: 'Pharmacy',            price: '₹0',   duration: '10 min', icon: Pill        },
    { name: 'Vaccination',         price: '₹150', duration: '15 min', icon: Syringe     },
  ],
  sunrise: [
    { name: 'Doctor Consultation', price: '₹400', duration: '20 min', icon: Stethoscope },
    { name: 'Health Checkup',      price: '₹900', duration: '60 min', icon: HeartPulse  },
    { name: 'Dental Checkup',      price: '₹350', duration: '30 min', icon: Smile       },
    { name: 'Radiology / X-Ray',   price: '₹600', duration: '30 min', icon: Scan        },
  ],
};

const BEAUTY_PARLOURS = [
  { id: 'glam',     name: 'Glam Studio',       rating: '4.8', dist: '0.6 km' },
  { id: 'pink',     name: 'Pink Petal Parlour', rating: '4.7', dist: '1.0 km' },
  { id: 'luxe',     name: 'Luxe Beauty',        rating: '4.9', dist: '0.4 km' },
  { id: 'serenity', name: 'Serenity Spa',       rating: '4.6', dist: '1.8 km' },
];

const BEAUTY_SERVICES = {
  glam: [
    { name: 'Facial',              price: '₹600',  duration: '45 min',  icon: Sparkles },
    { name: 'Bridal Makeup',       price: '₹3500', duration: '120 min', icon: Sparkles },
    { name: 'Waxing',              price: '₹300',  duration: '30 min',  icon: Sparkles },
    { name: 'Manicure & Pedicure', price: '₹500',  duration: '45 min',  icon: Sparkles },
    { name: 'Threading',           price: '₹50',   duration: '10 min',  icon: Sparkles },
    { name: 'Cleanup',             price: '₹400',  duration: '30 min',  icon: Sparkles },
  ],
  pink: [
    { name: 'Facial',          price: '₹550', duration: '45 min', icon: Sparkles },
    { name: 'Threading',       price: '₹40',  duration: '10 min', icon: Sparkles },
    { name: 'Waxing',          price: '₹280', duration: '30 min', icon: Sparkles },
    { name: 'Hair Styling',    price: '₹400', duration: '40 min', icon: Scissors },
    { name: 'Eyebrow Shaping', price: '₹80',  duration: '15 min', icon: Sparkles },
  ],
  luxe: [
    { name: 'Bridal Makeup',       price: '₹5000', duration: '150 min', icon: Sparkles },
    { name: 'Facial',              price: '₹800',  duration: '60 min',  icon: Sparkles },
    { name: 'Manicure & Pedicure', price: '₹700',  duration: '60 min',  icon: Sparkles },
    { name: 'Hair Styling',        price: '₹600',  duration: '45 min',  icon: Scissors },
    { name: 'Cleanup',             price: '₹500',  duration: '35 min',  icon: Sparkles },
  ],
  serenity: [
    { name: 'Facial',              price: '₹650', duration: '50 min', icon: Sparkles },
    { name: 'Waxing',              price: '₹320', duration: '30 min', icon: Sparkles },
    { name: 'Threading',           price: '₹60',  duration: '10 min', icon: Sparkles },
    { name: 'Eyebrow Shaping',     price: '₹90',  duration: '15 min', icon: Sparkles },
    { name: 'Manicure & Pedicure', price: '₹550', duration: '50 min', icon: Sparkles },
  ],
};

const RESTAURANTS = [
  { id: 'spice',  name: 'Spice Garden',  rating: '4.8', dist: '0.5 km' },
  { id: 'urban',  name: 'Urban Bites',   rating: '4.7', dist: '1.0 km' },
  { id: 'cafe',   name: 'The Cozy Cafe', rating: '4.9', dist: '0.3 km' },
  { id: 'royale', name: 'Royale Dine',   rating: '4.6', dist: '1.8 km' },
];

const RESTAURANT_SERVICES = {
  spice: [
    { name: 'Dine-In Table',    price: '₹100', duration: '45 min', icon: UtensilsCrossed },
    { name: 'Breakfast Buffet', price: '₹299', duration: '60 min', icon: Coffee          },
    { name: 'Lunch Thali',      price: '₹199', duration: '30 min', icon: Salad           },
    { name: 'Dinner Special',   price: '₹499', duration: '60 min', icon: Wine            },
    { name: 'Takeaway Order',   price: '₹0',   duration: '15 min', icon: Pizza           },
  ],
  urban: [
    { name: 'Dine-In Table',   price: '₹150', duration: '45 min', icon: UtensilsCrossed },
    { name: 'Pizza & Pasta',   price: '₹349', duration: '30 min', icon: Pizza           },
    { name: 'Cafe Brunch',     price: '₹249', duration: '40 min', icon: Coffee          },
    { name: 'Dessert Counter', price: '₹149', duration: '20 min', icon: IceCream        },
    { name: 'Takeaway Order',  price: '₹0',   duration: '10 min', icon: Pizza           },
  ],
  cafe: [
    { name: 'Cafe Table',       price: '₹50',  duration: '30 min', icon: Coffee   },
    { name: 'Breakfast Combo',  price: '₹199', duration: '30 min', icon: Coffee   },
    { name: 'Salad Bowl',       price: '₹179', duration: '20 min', icon: Salad    },
    { name: 'Dessert & Shakes', price: '₹149', duration: '20 min', icon: IceCream },
    { name: 'Takeaway Order',   price: '₹0',   duration: '10 min', icon: Pizza    },
  ],
  royale: [
    { name: 'Fine Dine Table', price: '₹500',  duration: '90 min',  icon: UtensilsCrossed },
    { name: 'Royal Buffet',    price: '₹799',  duration: '90 min',  icon: Wine            },
    { name: 'Private Dining',  price: '₹2000', duration: '120 min', icon: Wine            },
    { name: 'Dessert Platter', price: '₹299',  duration: '30 min',  icon: IceCream        },
    { name: 'Takeaway Order',  price: '₹0',    duration: '10 min',  icon: Pizza           },
  ],
};

const SERVICE_CENTERS = [
  { id: 'fastlane', name: 'FastLane Motors',  rating: '4.8', dist: '1.0 km' },
  { id: 'autocare', name: 'AutoCare Plus',    rating: '4.7', dist: '1.5 km' },
  { id: 'revup',    name: 'Rev Up Garage',    rating: '4.9', dist: '0.7 km' },
  { id: 'bikezone', name: 'BikeZone Service', rating: '4.6', dist: '2.0 km' },
];

const SERVICE_CENTER_SERVICES = {
  fastlane: [
    { name: 'Car Wash & Polish', price: '₹499',  duration: '45 min',  icon: Car        },
    { name: 'Oil Change',        price: '₹799',  duration: '30 min',  icon: Fuel       },
    { name: 'Tyre Rotation',     price: '₹299',  duration: '30 min',  icon: Settings2  },
    { name: 'AC Service',        price: '₹1299', duration: '90 min',  icon: Wind       },
    { name: 'Full Car Service',  price: '₹2999', duration: '180 min', icon: Wrench     },
    { name: 'Insurance Checkup', price: '₹0',    duration: '20 min',  icon: ShieldCheck},
  ],
  autocare: [
    { name: 'Car Wash',            price: '₹299',  duration: '30 min', icon: Car        },
    { name: 'Oil & Filter Change', price: '₹899',  duration: '45 min', icon: Fuel       },
    { name: 'Brake Service',       price: '₹1499', duration: '60 min', icon: Settings2  },
    { name: 'Battery Replacement', price: '₹2499', duration: '30 min', icon: Wrench     },
    { name: 'AC Regas',            price: '₹999',  duration: '60 min', icon: Wind       },
  ],
  revup: [
    { name: 'Full Car Service',  price: '₹3499', duration: '240 min', icon: Wrench    },
    { name: 'Denting & Painting',price: '₹4999', duration: '480 min', icon: Car       },
    { name: 'Engine Diagnosis',  price: '₹599',  duration: '60 min',  icon: Settings2 },
    { name: 'Tyre Replacement',  price: '₹2999', duration: '45 min',  icon: Settings2 },
    { name: 'Car Detailing',     price: '₹1999', duration: '120 min', icon: Sparkles  },
  ],
  bikezone: [
    { name: 'Bike Wash',         price: '₹99',  duration: '20 min', icon: Bike       },
    { name: 'Bike Full Service', price: '₹599', duration: '90 min', icon: Wrench     },
    { name: 'Oil Change',        price: '₹299', duration: '20 min', icon: Fuel       },
    { name: 'Chain Lubrication', price: '₹149', duration: '15 min', icon: Settings2  },
    { name: 'Tyre Puncture Fix', price: '₹99',  duration: '20 min', icon: Bike       },
    { name: 'Brake Adjustment',  price: '₹199', duration: '20 min', icon: ShieldCheck},
  ],
};

const TIME_SLOTS = [
  '09:00 AM', '10:00 AM', '11:00 AM', '12:00 PM',
  '01:00 PM', '02:00 PM', '03:00 PM', '04:00 PM',
  '05:00 PM', '06:00 PM',
];

// ─── Breadcrumb ───────────────────────────────────────────────────────────────
const Breadcrumb = ({ items, onReset }) => (
  <div className="flex items-center gap-2 flex-wrap">
    {items.map((item, i) => (
      <React.Fragment key={i}>
        {i > 0 && <ChevronRight className="w-3.5 h-3.5 text-slate-400" />}
        <span className={`text-xs font-semibold ${i === items.length - 1 ? 'text-brand-purple' : 'text-slate-400'}`}>
          {item}
        </span>
      </React.Fragment>
    ))}
    <button onClick={onReset} className="ml-2 p-1 rounded-md hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors">
      <X className="w-3.5 h-3.5 text-slate-400" />
    </button>
  </div>
);

// ─── Main Component ───────────────────────────────────────────────────────────
const UserDashboard = () => {
  const { user } = useAuth();
  const { joinQueueRoom, leaveQueueRoom, socket } = useSocket();
  const { addToast } = useToast();

  const [queues, setQueues]               = useState([]);
  const [myTokens, setMyTokens]           = useState([]);
  const [loading, setLoading]             = useState(true);
  const [joinModalOpen, setJoinModalOpen] = useState(false);
  const [selectedQueue, setSelectedQueue] = useState(null);
  const [guestName, setGuestName]         = useState(user?.name || '');
  const [bookedSlots, setBookedSlots]     = useState([]);
  const [bookingLoading, setBookingLoading] = useState(false);

  const [selectedCategory, setSelectedCategory] = useState(null);
  const [selectedPlace, setSelectedPlace]       = useState(null);
  const [selectedService, setSelectedService]   = useState(null);
  const [selectedSlot, setSelectedSlot]         = useState(null);

  const resetFlow = () => {
    setSelectedCategory(null);
    setSelectedPlace(null);
    setSelectedService(null);
    setSelectedSlot(null);
    setBookedSlots([]);
  };

  // ── Fetch booked slots when place selected ────────────────────────────────
  useEffect(() => {
    if (!selectedPlace) return;
    const fetchBookedSlots = async () => {
      try {
        const res = await api.get(`/bookings/slots/${selectedPlace.id}`);
        if (res.data.success) setBookedSlots(res.data.data);
      } catch {
        setBookedSlots([]);
      }
    };
    fetchBookedSlots();
  }, [selectedPlace]);

  // ── Confirm Booking ───────────────────────────────────────────────────────
  const handleConfirmBooking = async () => {
    setBookingLoading(true);
    try {
      const res = await api.post('/bookings', {
        category: selectedCategory,
        placeName: selectedPlace?.name,
        placeId: selectedPlace?.id,
        serviceName: selectedService?.name,
        servicePrice: selectedService?.price,
        serviceDuration: selectedService?.duration,
        timeSlot: selectedSlot,
      });
      if (res.data.success) {
        addToast(`🎉 Booking Confirmed! ${selectedService?.name} at ${selectedPlace?.name}`, 'success', 6000);
        resetFlow();
      }
    } catch (error) {
      addToast(error.response?.data?.message || 'Booking failed. Please try again.', 'error');
    } finally {
      setBookingLoading(false);
    }
  };

  // ── Dashboard Data ────────────────────────────────────────────────────────
  const fetchDashboardData = async () => {
    try {
      const [queuesRes, tokensRes] = await Promise.all([
        api.get('/queues'),
        api.get('/tokens/my-tokens'),
      ]);
      if (queuesRes.data.success) setQueues(queuesRes.data.data);
      if (tokensRes.data.success) {
        const active = tokensRes.data.data.filter(t =>
          ['waiting', 'called', 'serving'].includes(t.status)
        );
        setMyTokens(active);
        active.forEach(t => joinQueueRoom(t.queue._id));
      }
    } catch {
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
    const refresh = () => fetchDashboardData();
    const onCalled = (token) => {
      const mine = myTokens.some(t => t._id === token._id) || token.user === user?._id;
      if (mine) {
        addToast(`Your Turn! Proceed to ${token.counter || 'Counter 1'}`, 'success', 8000);
        try { new Audio('https://assets.mixkit.co/active_storage/sfx/2869/2869-84.wav').play(); } catch {}
      }
      refresh();
    };
    socket.on('token_joined', refresh);
    socket.on('token_called', onCalled);
    socket.on('token_completed', refresh);
    socket.on('token_skipped', refresh);
    socket.on('queue_status_changed', refresh);
    return () => {
      socket.off('token_joined', refresh);
      socket.off('token_called', onCalled);
      socket.off('token_completed', refresh);
      socket.off('token_skipped', refresh);
      socket.off('queue_status_changed', refresh);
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
      const res = await api.post('/tokens/join', {
        queueId: selectedQueue._id,
        customerName: guestName,
      });
      if (res.data.success) {
        addToast(`Joined! Your Token is #${res.data.data.tokenNumber}`, 'success');
        joinQueueRoom(selectedQueue._id);
        fetchDashboardData();
        setJoinModalOpen(false);
      }
    } catch (err) {
      addToast(err.response?.data?.message || 'Failed to join queue', 'error');
    }
  };

  const places =
    selectedCategory === 'salon'      ? SALONS :
    selectedCategory === 'hospital'   ? HOSPITALS :
    selectedCategory === 'beauty'     ? BEAUTY_PARLOURS :
    selectedCategory === 'restaurant' ? RESTAURANTS :
    selectedCategory === 'service'    ? SERVICE_CENTERS : [];

  const services =
    selectedCategory === 'salon'      ? (selectedPlace ? SALON_SERVICES[selectedPlace.id]          || [] : []) :
    selectedCategory === 'hospital'   ? (selectedPlace ? HOSPITAL_SERVICES[selectedPlace.id]       || [] : []) :
    selectedCategory === 'beauty'     ? (selectedPlace ? BEAUTY_SERVICES[selectedPlace.id]         || [] : []) :
    selectedCategory === 'restaurant' ? (selectedPlace ? RESTAURANT_SERVICES[selectedPlace.id]     || [] : []) :
    selectedCategory === 'service'    ? (selectedPlace ? SERVICE_CENTER_SERVICES[selectedPlace.id] || [] : []) : [];

  const PlaceIcon =
    selectedCategory === 'salon'      ? Scissors :
    selectedCategory === 'hospital'   ? Stethoscope :
    selectedCategory === 'restaurant' ? UtensilsCrossed :
    selectedCategory === 'service'    ? Car : Sparkles;

  const placeSectionLabel =
    selectedCategory === 'salon'      ? 'Nearby Salons' :
    selectedCategory === 'hospital'   ? 'Nearby Hospitals' :
    selectedCategory === 'restaurant' ? 'Nearby Restaurants' :
    selectedCategory === 'service'    ? 'Nearby Service Centers' : 'Nearby Parlours';

  const breadcrumbItems = [
    CATEGORIES.find(c => c.id === selectedCategory)?.label,
    selectedPlace?.name,
    selectedService?.name,
    selectedSlot,
  ].filter(Boolean);

  const firstName = user?.name?.split(' ')[0] || 'there';

  return (
    <div
      className="relative min-h-[calc(100vh-76px)] bg-[#f5f7ff] dark:bg-background-dark text-slate-800 dark:text-white p-6 md:p-10"
      style={{ backgroundImage: `radial-gradient(circle, #c4b5fd22 1px, transparent 1px)`, backgroundSize: '28px 28px' }}
    >
      <div className="max-w-7xl mx-auto space-y-8 relative z-10">

        {/* ── Hero Header ── */}
        <div className="rounded-2xl border border-brand-purple/20 bg-gradient-to-br from-brand-purple/5 to-brand-cyan/5 dark:from-brand-purple/10 dark:to-brand-cyan/10 p-6 md:p-8">
          <p className="text-xs text-brand-purple uppercase tracking-widest font-bold mb-1">
            Welcome Back
          </p>
          <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight text-slate-900 dark:text-white">
            Hey, <span className="text-brand-purple">{firstName}!</span> 👋
          </h1>
          <p className="text-base text-slate-500 dark:text-slate-400 mt-2 max-w-xl">
            Ready to skip the wait? <strong className="text-slate-700 dark:text-slate-200">Book your slot in under 30 seconds</strong> — no phone calls, no queues.
          </p>
          <div className="flex flex-wrap items-center gap-3 mt-4">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-emerald-600 bg-emerald-500/10 border border-emerald-500/20 px-3 py-1.5 rounded-full">
              <CheckCircle className="w-3.5 h-3.5" /> Instant Booking
            </div>
            <div className="flex items-center gap-1.5 text-xs font-semibold text-brand-purple bg-brand-purple/10 border border-brand-purple/20 px-3 py-1.5 rounded-full">
              <Clock className="w-3.5 h-3.5" /> Save Your Time
            </div>
            <div className="flex items-center gap-1.5 text-xs font-semibold text-brand-cyan bg-brand-cyan/10 border border-brand-cyan/20 px-3 py-1.5 rounded-full">
              <ShieldCheck className="w-3.5 h-3.5" /> Trusted Services
            </div>
          </div>
        </div>

        {/* ── Active Tickets ── */}
        {myTokens.length > 0 && (
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <Ticket className="w-4 h-4 text-brand-purple" />
              <h2 className="text-base font-bold text-slate-900 dark:text-white">Your Active Bookings</h2>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {myTokens.map((token) => (
                <GlassCard key={token._id} hoverGlow={token.status === 'called' ? 'cyan' : 'purple'}
                  className={`relative overflow-hidden ${token.status === 'called' ? 'ring-2 ring-brand-cyan/40' : ''}`}>
                  {token.status === 'called' && (
                    <div className="absolute top-0 right-0 px-3 py-1 bg-brand-cyan text-white text-[10px] font-bold uppercase tracking-wider rounded-bl-lg flex items-center gap-1 animate-pulse">
                      <Clock className="w-3 h-3" /> It's Your Turn!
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
                          <span className="text-[10px] text-slate-400 font-medium block">Status</span>
                          <span className={`text-sm font-bold ${token.status === 'called' ? 'text-brand-cyan' : 'text-slate-500'}`}>
                            {token.status === 'called' ? '🎉 At Counter' : '⏳ In Queue'}
                          </span>
                        </div>
                        <div>
                          <span className="text-[10px] text-slate-400 font-medium block">Avg Wait</span>
                          <span className="text-sm font-bold text-slate-500">{token.queue?.averageServiceTime || 10} mins</span>
                        </div>
                      </div>
                    </div>
                    <div className="flex flex-col items-center justify-center px-5 py-3 rounded-xl bg-slate-100 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 min-w-[90px]">
                      <span className="text-[10px] text-slate-400 font-bold uppercase">Token</span>
                      <span className={`text-4xl font-extrabold ${token.status === 'called' ? 'text-brand-cyan' : 'text-brand-purple'}`}>
                        {token.tokenNumber}
                      </span>
                    </div>
                  </div>
                  {token.status === 'called' && (
                    <div className="mt-4 pt-3 border-t border-brand-cyan/20 text-xs font-bold text-brand-cyan flex items-center gap-1.5 animate-pulse">
                      <CheckCircle className="w-3.5 h-3.5" />
                      Please proceed to {token.counter || 'Counter 1'} immediately!
                    </div>
                  )}
                </GlassCard>
              ))}
            </div>
          </div>
        )}

        {/* ── STEP 1: Category ── */}
        <div className="space-y-4">
          <div>
            <h2 className="text-xl font-bold text-slate-900 dark:text-white">
              Where Would You Like To Go Today?
            </h2>
            <p className="text-sm text-slate-500 mt-0.5">
              Pick a category — we'll show you the <strong className="text-slate-700 dark:text-slate-300">best options near you.</strong>
            </p>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
            {CATEGORIES.map(({ id, label, sub, icon: Icon }) => (
              <motion.div
                key={id}
                whileHover={{ y: -3 }}
                whileTap={{ scale: 0.97 }}
                onClick={() => { setSelectedCategory(id); setSelectedPlace(null); setSelectedService(null); setSelectedSlot(null); setBookedSlots([]); }}
                className={`cursor-pointer rounded-xl border p-5 flex flex-col items-center gap-3 transition-all duration-200 ${
                  selectedCategory === id
                    ? 'border-brand-purple bg-brand-purple/10 shadow-md shadow-brand-purple/10'
                    : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/40 hover:border-brand-purple/40'
                }`}
              >
                <div className={`w-11 h-11 rounded-xl flex items-center justify-center ${
                  selectedCategory === id ? 'bg-brand-purple text-white' : 'bg-slate-100 dark:bg-slate-800 text-brand-purple'
                }`}>
                  <Icon className="w-5 h-5" />
                </div>
                <div className="text-center">
                  <p className="text-sm font-semibold text-slate-900 dark:text-white">{label}</p>
                  <p className="text-xs text-slate-400 mt-0.5">{sub}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>

        {/* ── STEP 2: Place ── */}
        <AnimatePresence>
          {selectedCategory && places.length > 0 && (
            <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 16 }} className="space-y-4">
              <Breadcrumb
                items={breadcrumbItems.length ? breadcrumbItems : [CATEGORIES.find(c => c.id === selectedCategory)?.label]}
                onReset={resetFlow}
              />
              <div>
                <h2 className="text-xl font-bold text-slate-900 dark:text-white">{placeSectionLabel}</h2>
                <p className="text-sm text-slate-500 mt-0.5">
                  <strong className="text-slate-700 dark:text-slate-300">Tap a place</strong> to explore available services.
                </p>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                {places.map((place) => (
                  <motion.div
                    key={place.id}
                    whileHover={{ y: -3 }}
                    whileTap={{ scale: 0.97 }}
                    onClick={() => { setSelectedPlace(place); setSelectedService(null); setSelectedSlot(null); }}
                    className={`cursor-pointer rounded-xl border p-5 transition-all duration-200 ${
                      selectedPlace?.id === place.id
                        ? 'border-brand-purple bg-brand-purple/10 shadow-md shadow-brand-purple/10'
                        : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/40 hover:border-brand-purple/40'
                    }`}
                  >
                    <div className="flex items-start justify-between mb-3">
                      <div className={`w-9 h-9 rounded-lg flex items-center justify-center ${
                        selectedPlace?.id === place.id ? 'bg-brand-purple text-white' : 'bg-brand-purple/10 text-brand-purple'
                      }`}>
                        <PlaceIcon className="w-4 h-4" />
                      </div>
                      {selectedPlace?.id === place.id && <CheckCircle className="w-4 h-4 text-brand-purple" />}
                    </div>
                    <h3 className="text-sm font-semibold text-slate-900 dark:text-white">{place.name}</h3>
                    <div className="flex items-center gap-3 mt-1.5">
                      <span className="text-xs text-amber-500 font-semibold">★ {place.rating}</span>
                      <span className="text-xs text-slate-400">{place.dist}</span>
                    </div>
                  </motion.div>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* ── STEP 3: Service ── */}
        <AnimatePresence>
          {selectedPlace && services.length > 0 && (
            <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 16 }} className="space-y-4">
              <div>
                <h2 className="text-xl font-bold text-slate-900 dark:text-white">
                  {selectedCategory === 'restaurant' ? 'What Are You In The Mood For?' : 'What Would You Like Today?'}
                </h2>
                <p className="text-sm text-slate-500 mt-0.5">
                  Choose a service — <strong className="text-slate-700 dark:text-slate-300">we'll find the perfect time slot for you.</strong>
                </p>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {services.map((service, i) => {
                  const Icon = service.icon;
                  const isSelected = selectedService?.name === service.name;
                  return (
                    <motion.div
                      key={i}
                      whileHover={{ y: -2 }}
                      whileTap={{ scale: 0.97 }}
                      onClick={() => { setSelectedService(service); setSelectedSlot(null); }}
                      className={`cursor-pointer rounded-xl border p-5 transition-all duration-200 ${
                        isSelected
                          ? 'border-brand-purple bg-brand-purple/10 shadow-md shadow-brand-purple/10'
                          : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/40 hover:border-brand-purple/40'
                      }`}
                    >
                      <div className="flex items-start justify-between">
                        <div className={`w-9 h-9 rounded-lg flex items-center justify-center ${
                          isSelected ? 'bg-brand-purple text-white' : 'bg-brand-purple/10 text-brand-purple'
                        }`}>
                          <Icon className="w-4 h-4" />
                        </div>
                        {isSelected && <CheckCircle className="w-4 h-4 text-brand-purple" />}
                      </div>
                      <div className="mt-3">
                        <h3 className="text-sm font-semibold text-slate-900 dark:text-white">{service.name}</h3>
                        <div className="flex items-center gap-3 mt-1.5">
                          <span className="text-sm font-bold text-brand-purple">
                            {service.price === '₹0' ? 'Free' : service.price}
                          </span>
                          <span className="text-xs text-slate-400 flex items-center gap-1">
                            <Clock className="w-3 h-3" /> {service.duration}
                          </span>
                        </div>
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* ── STEP 4: Time Slots ── */}
        <AnimatePresence>
          {selectedService && (
            <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 16 }} className="space-y-4">
              <div>
                <h2 className="text-xl font-bold text-slate-900 dark:text-white">
                  Pick Your Perfect Time Slot
                </h2>
                <p className="text-sm text-slate-500 mt-0.5">
                  <span className="inline-flex items-center gap-1 text-rose-400 font-semibold"><X className="w-3 h-3" /> Greyed slots</span> are already booked — <strong className="text-slate-700 dark:text-slate-300">choose an available one.</strong>
                </p>
              </div>
              <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
                {TIME_SLOTS.map((slot) => {
                  const isBooked = bookedSlots.includes(slot);
                  const isSelected = selectedSlot === slot;
                  return (
                    <motion.button
                      key={slot}
                      whileHover={!isBooked ? { y: -2 } : {}}
                      whileTap={!isBooked ? { scale: 0.96 } : {}}
                      onClick={() => !isBooked && setSelectedSlot(slot)}
                      disabled={isBooked}
                      className={`py-3 px-4 rounded-xl border text-sm font-semibold transition-all duration-200 relative ${
                        isBooked
                          ? 'border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-800/50 text-slate-300 dark:text-slate-600 cursor-not-allowed'
                          : isSelected
                          ? 'bg-brand-purple text-white border-brand-purple shadow-md shadow-brand-purple/20'
                          : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/40 text-slate-700 dark:text-slate-300 hover:border-brand-purple/40'
                      }`}
                    >
                      {slot}
                      {isBooked && (
                        <span className="absolute -top-1.5 -right-1.5 w-4 h-4 rounded-full bg-rose-400 flex items-center justify-center">
                          <X className="w-2.5 h-2.5 text-white" />
                        </span>
                      )}
                    </motion.button>
                  );
                })}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* ── STEP 5: Booking Summary ── */}
        <AnimatePresence>
          {selectedSlot && (
            <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 16 }}>
              <div className="rounded-xl border border-brand-purple/30 bg-brand-purple/5 dark:bg-brand-purple/10 p-6 space-y-5">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                      🎉 Almost There, <span className="text-brand-purple">{firstName}!</span>
                    </h2>
                    <p className="text-sm text-slate-500 mt-0.5">
                      Review your details and <strong className="text-slate-700 dark:text-slate-300">confirm to secure your slot.</strong>
                    </p>
                  </div>
                  <span className="px-2.5 py-1 rounded-full bg-emerald-500/10 text-emerald-500 border border-emerald-500/20 text-xs font-semibold whitespace-nowrap">
                    ✓ Slot Available
                  </span>
                </div>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 p-4 rounded-lg bg-white/60 dark:bg-slate-900/40 border border-slate-200/60 dark:border-slate-800">
                  {[
                    { label: 'Category',  value: CATEGORIES.find(c => c.id === selectedCategory)?.label },
                    { label: selectedCategory === 'restaurant' ? 'Restaurant' : 'Place', value: selectedPlace?.name },
                    { label: selectedCategory === 'restaurant' ? 'Dining Option' : 'Service', value: selectedService?.name },
                    { label: 'Time Slot', value: selectedSlot },
                  ].map(({ label, value }) => (
                    <div key={label} className="space-y-1">
                      <p className="text-[10px] text-slate-400 uppercase tracking-widest font-semibold">{label}</p>
                      <p className="text-sm font-bold text-slate-900 dark:text-white">{value}</p>
                    </div>
                  ))}
                </div>
                <div className="flex items-center justify-between pt-2 border-t border-brand-purple/20">
                  <div>
                    <p className="text-xs text-slate-400">{selectedCategory === 'restaurant' ? 'Cover Charge' : 'Total Amount'}</p>
                    <p className="text-2xl font-extrabold text-brand-purple">
                      {selectedService?.price === '₹0' ? 'Free' : selectedService?.price}
                    </p>
                  </div>
                  <div className="flex gap-3">
                    <button
                      onClick={resetFlow}
                      className="px-4 py-2.5 rounded-lg border border-slate-200 dark:border-slate-800 text-sm font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
                    >
                      Cancel
                    </button>
                    <motion.button
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.97 }}
                      onClick={handleConfirmBooking}
                      disabled={bookingLoading}
                      className="px-6 py-2.5 rounded-lg bg-brand-purple hover:bg-brand-purple-dark text-white text-sm font-bold shadow-md shadow-brand-purple/20 transition-all duration-200 flex items-center gap-2 disabled:opacity-60 disabled:cursor-not-allowed"
                    >
                      {bookingLoading ? (
                        <>Processing... <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /></>
                      ) : (
                        <>{selectedCategory === 'restaurant' ? 'Confirm Reservation' : 'Confirm Booking'} <CalendarCheck className="w-4 h-4" /></>
                      )}
                    </motion.button>
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* ── Available Queues ── */}
        <div className="space-y-3">
          <div>
            <h2 className="text-xl font-bold text-slate-900 dark:text-white">Live Queues Near You</h2>
            <p className="text-sm text-slate-500 mt-0.5">
              Join a queue — <strong className="text-slate-700 dark:text-slate-300">we'll notify you the moment it's your turn.</strong>
            </p>
          </div>
          {loading ? (
            <QueueSkeleton type="card" count={3} />
          ) : queues.length === 0 ? (
            <div className="text-center py-16 border border-dashed border-slate-200 dark:border-slate-800 rounded-xl">
              <AlertTriangle className="w-7 h-7 text-slate-300 dark:text-slate-600 mx-auto mb-3" />
              <p className="text-sm font-semibold text-slate-500">No queues available right now</p>
              <p className="text-xs text-slate-400 mt-1">Check back soon — new queues open throughout the day.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {queues.map((queue) => {
                const isJoined = myTokens.some(t => t.queue?._id === queue._id);
                const isPaused = queue.status === 'paused';
                return (
                  <GlassCard key={queue._id} hoverGlow={isPaused ? 'purple' : 'cyan'} className="flex flex-col justify-between h-full space-y-4">
                    <div className="space-y-3">
                      <div className="flex items-start justify-between">
                        <div className="w-10 h-10 rounded-lg bg-brand-purple/10 border border-brand-purple/20 flex items-center justify-center">
                          <Ticket className="w-5 h-5 text-brand-purple" />
                        </div>
                        <span className={`px-2.5 py-0.5 rounded-full text-xs font-semibold border ${
                          isPaused ? 'bg-rose-500/10 text-rose-500 border-rose-500/20' : 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20'
                        }`}>
                          {isPaused ? 'Paused' : 'Active'}
                        </span>
                      </div>
                      <div className="space-y-1">
                        <h3 className="text-base font-semibold text-slate-900 dark:text-white tracking-tight">{queue.name}</h3>
                        <p className="text-sm text-slate-400 line-clamp-2">{queue.description || 'No description provided.'}</p>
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
                          isJoined ? 'bg-slate-100 dark:bg-slate-800 text-slate-400 cursor-not-allowed'
                          : isPaused ? 'bg-rose-500/5 text-rose-400 border border-rose-500/10 cursor-not-allowed'
                          : 'bg-brand-purple hover:bg-brand-purple-dark text-white shadow-sm shadow-brand-purple/20'
                        }`}
                      >
                        {isJoined ? '✓ Joined' : isPaused ? 'Paused' : <> Join Queue <ArrowRight className="w-3 h-3" /> </>}
                      </button>
                    </div>
                  </GlassCard>
                );
              })}
            </div>
          )}
        </div>

      </div>

      {/* ── Join Modal ── */}
      <AnimatePresence>
        {joinModalOpen && selectedQueue && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-6 bg-black/50 backdrop-blur-sm">
            <motion.div initial={{ scale: 0.96, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.96, opacity: 0 }} transition={{ duration: 0.15 }} className="max-w-md w-full">
              <GlassCard hoverGlow="cyan" className="text-left space-y-5">
                <div className="space-y-1">
                  <h3 className="text-lg font-bold text-slate-900 dark:text-white">Join {selectedQueue.name}</h3>
                  <p className="text-sm text-slate-400">Confirm your name to get a live queue token.</p>
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Your Name</label>
                  <input type="text" required value={guestName} onChange={e => setGuestName(e.target.value)} placeholder="Enter your name"
                    className="w-full px-4 py-2.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/50 text-sm focus:outline-none focus:border-brand-purple/50 focus:ring-2 focus:ring-brand-purple/20 transition-all text-slate-800 dark:text-white" />
                </div>
                <div className="flex gap-2 justify-end pt-1">
                  <button onClick={() => setJoinModalOpen(false)} className="px-4 py-2 rounded-lg border border-slate-200 dark:border-slate-800 text-sm font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors">Cancel</button>
                  <button onClick={handleJoinQueue} className="px-4 py-2 rounded-lg bg-brand-purple hover:bg-brand-purple-dark text-white text-sm font-semibold shadow-sm shadow-brand-purple/20 transition-all duration-200">Confirm & Join</button>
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