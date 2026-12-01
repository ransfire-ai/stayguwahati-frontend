'use client';

import React, { useState, useEffect, useRef, FormEvent } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  Home,
  LogOut,
  Plus,
  Plane,
  Heart,
  History,
  IdCard,
  Building2,
  Star,
  CalendarCheck,
  List,
  X,
  Send,
  MapPin,
  MessageSquare,
  ArrowRight,
  Loader2,
  Calendar,
  FileText,
  ShieldCheck
} from 'lucide-react';

const BACKEND_URL = 'https://stayguwahati-backend.onrender.com';

// Authentication/session security
// - Closing the browser/tab logs the user out because the auth token is stored
//   only in sessionStorage by this dashboard.
// - Inactivity timeout logs the user out automatically after 30 minutes.
// - Activity includes mouse, keyboard, touch, scroll and pointer interaction.
const INACTIVITY_TIMEOUT_MS = 30 * 60 * 1000;
const INACTIVITY_CHECK_INTERVAL_MS = 60 * 1000;

interface UserProfile {
  id?: string;
  _id?: string;
  name: string;
  email: string;
  role?: string;
}

interface Property {
  _id?: string;
  id?: string;
  title?: string;
  propertyName?: string;
  locality?: string;
  location?: string;
  city?: string;
  address?: string;
  price?: number;
  pricePerNight?: number;
  image?: string;
  imageUrl?: string;
  propertyImage?: string;
  images?: string[];
  status?: string;
  rating?: number;
  reviewsCount?: number;
  hostEmail?: string;
  ownerEmail?: string;
  userEmail?: string;
  roomTypes?: Array<{ _id: string; name: string; units: number; maxGuests?: number; pricePerNight?: number }>;
  host?: {
    name?: string;
    email?: string;
    phone?: string;
    avatar?: string;
    isVerified?: boolean;
  };
}

interface Booking {
  _id?: string;
  id?: string;
  email?: string;
  guestEmail?: string;
  userEmail?: string;
  hostEmail?: string;
  ownerEmail?: string;
  guestName?: string;
  userName?: string;
  name?: string;
  guest?: string;
  firstName?: string;
  lastName?: string;
  phone?: string;
  guestPhone?: string;
  recipientPhone?: string;
  userPhone?: string;
  propertyName?: string;
  title?: string;
  propertyId?: any;
  homestayId?: any;
  property?: any;
  location?: string;
  totalPrice?: number;
  price?: number;
  payout?: number;
  dates?: string;
  checkInDate?: string;
  checkIn?: string;
  checkOutDate?: string;
  checkOut?: string;
  createdAt?: string;
  image?: string;
  propertyImage?: string;
  images?: string[];
  status?: string;
  guests?: number;
  specialRequests?: string;
  identityDocumentType?: string;
  identityVerificationStatus?: 'pending' | 'verified' | 'rejected';
  identityDocumentId?: string;
}

interface ChatMessage {
  _id?: string;
  senderName: string;
  guestName: string;
  propertyTitle: string;
  message: string;
  createdAt?: string;
}

type Language = 'en' | 'as' | 'hi';

const dictionary = {
  en: {
    welcome: "Hello",
    subTextTraveler: "Manage your traveler reservations and local itineraries.",
    subTextHost: "Oversee property listings, analyze data, and manage income tracks.",
    switchHost: "Switch to Host Mode",
    switchTraveler: "Switch to Traveler Mode",
    listProp: "List New Property",
    travelerHead: "Your Bookings & Trips",
    upcoming: "Upcoming Stay",
    viewReceipt: "View Receipt →",
    wishlistHead: "Your Saved Wishlists",
    historyHead: "Past Trips History",
    completed: "Completed",
    profileHead: "Traveler Profile Credentials",
    labelName: "Display / Preferred Name",
    labelEmail: "Email Coordinates",
    updateBtn: "Update Settings Data",
    hostHead: "Your Managed Properties Directory",
    incomeLabel: "Monthly Income",
    listingsLabel: "Active Listings",
    ratingLabel: "Platform Rating",
    pipelineHead: "Reservation Control Pipeline",
    thG: "Guest",
    thP: "Property",
    thD: "Dates",
    thPay: "Payout",
    thS: "Status",
    thA: "Actions",
    statusConf: "Confirmed",
    activeListHead: "Your Active Listings",
    msgBtn: "Message",
    noBookings: "No upcoming bookings found. Explore properties to book your next stay!",
    noWishlist: "Your wishlist is currently empty.",
    noHistory: "No past trips recorded.",
    noReservations: "No reservations found in your pipeline.",
    noProperties: "No properties listed by you yet."
  },
  as: {
    welcome: "নমস্কাৰ",
    subTextTraveler: "আপোনাৰ ভ্ৰমণ সংৰক্ষণ আৰু স্থানীয় ভ্ৰমণসূচী পৰিচালনা কৰক।",
    subTextHost: "সম্পত্তিৰ তালিকা পৰীক্ষা কৰক, তথ্য বিশ্লেষণ কৰক, আৰু উপাৰ্জন ট্ৰেক পৰিচালনা কৰক।",
    switchHost: "হোষ্ট মোডলৈ সলনি কৰক",
    switchTraveler: "ভ্ৰমণকাৰী মোডলৈ সলনি কৰক",
    listProp: "নতুন সম্পত্তি তালিকাভুক্ত কৰক",
    travelerHead: "আপোনাৰ বুকিং আৰু ভ্ৰমণসমূহ",
    upcoming: "অনাগত থকাৰ ব্যৱস্থা",
    viewReceipt: "ৰচিদ চাওক →",
    wishlistHead: "আপোনাৰ সংৰক্ষিত ইচ্ছাতালিকা",
    historyHead: "অতীতৰ ভ্ৰমণ ইতিহাস",
    completed: "সম্পূৰ্ণ হ’ল",
    profileHead: "ভ্ৰমণকাৰী প্ৰফাইলৰ প্ৰমাণপত্ৰ",
    labelName: "প্ৰদৰ্শন / পছন্দৰ নাম",
    labelEmail: "ইমেইল ঠিকনা",
    updateBtn: "ছেটিংছ ডাটা আপডেট কৰক",
    hostHead: "আপোনাৰ পৰিচালিত সম্পত্তি নিৰ্দেশিকা",
    incomeLabel: "মাহিলী উপাৰ্জন",
    listingsLabel: "সক্ৰিয় তালিকাসমূহ",
    ratingLabel: "প্লেটফৰ্ম ৰেটিং",
    pipelineHead: "সংৰক্ষণ নিয়ন্ত্ৰণ পাইপলাইন",
    thG: "অতিথি",
    thP: "সম্পত্তি",
    thD: "তাৰিখ",
    thPay: "পৰিশোধ",
    thS: "স্থিতি",
    thA: "কাৰ্য্যসমূহ",
    statusConf: "নিশ্চিত কৰা হৈছে",
    activeListHead: "আপোনাৰ সক্ৰিয় তালিকাসমূহ",
    msgBtn: "বাৰ্তা পঠিয়াওক",
    noBookings: "কোনো অনাগত বুকিং পোৱা নগ’ল। আপোনাৰ পৰৱৰ্তী ভ্ৰমণৰ বাবে সম্পত্তি অন্বেষণ কৰক!",
    noWishlist: "আপোনাৰ ইচ্ছাতালিকা বৰ্তমান খালী।",
    noHistory: "কোনো অতীতৰ ভ্ৰমণ ৰেকৰ্ড কৰা হোৱা নাই।",
    noReservations: "পাইপলাইনত কোনো সংৰক্ষণ পোৱা নগ’ল।",
    noProperties: "আপোনাৰ দ্বাৰা কোনো সম্পত্তি তালিকাভুক্ত কৰা হোৱা নাই।"
  },
  hi: {
    welcome: "नमस्ते",
    subTextTraveler: "अपनी यात्री बुकिंग और स्थानीय यात्रा कार्यक्रमों का प्रबंधन करें।",
    subTextHost: "संपत्ति लिस्टिंग की देखरेख करें, डेटा का विश्लेषण करें और आय ट्रैक प्रबंधित करें।",
    switchHost: "होस्ट मोड पर जाएं",
    switchTraveler: "यात्री मोड पर जाएं",
    listProp: "नई संपत्ति सूचीबद्ध करें",
    travelerHead: "आपकी बुकिंग और यात्राएं",
    upcoming: "आगामी प्रवास",
    viewReceipt: "रसीद देखें →",
    wishlistHead: "आपकी सहेजी गई विशलिस्ट",
    historyHead: "पुरानी यात्राओं का इतिहास",
    completed: "पूर्ण",
    profileHead: "यात्री प्रोफ़ाइल क्रेडेंशियल",
    labelName: "प्रदर्शित / पसंदीदा नाम",
    labelEmail: "ईमेल आईडी",
    updateBtn: "प्रोफ़ाइल डेटा अपडेट करें",
    hostHead: "आपकी प्रबंधित संपत्तियों की निर्देशिका",
    incomeLabel: "मासिक आय",
    listingsLabel: "सक्रिय लिस्टिंग",
    ratingLabel: "प्लेटफ़ॉर्म रेटिंग",
    pipelineHead: "बुकिंग नियंत्रण पाइपलाइन",
    thG: "अतिथि",
    thP: "संपत्ति",
    thD: "तारीखें",
    thPay: "भुगतान",
    thS: "स्थिति",
    thA: "कार्रवाई",
    statusConf: "पुष्टि की गई",
    activeListHead: "आपकी सक्रिय लिस्टिंग",
    msgBtn: "संदेश भेजें",
    noBookings: "कोई आगामी बुकिंग नहीं मिली। अपनी अगली यात्रा बुक करने के लिए संपत्तियों का अन्वेषण करें!",
    noWishlist: "आपकी विशलिस्ट वर्तमान में खाली है।",
    noHistory: "कोई पुरानी यात्रा दर्ज नहीं की गई है।",
    noReservations: "आपकी पाइपलाइन में कोई आरक्षण नहीं मिला।",
    noProperties: "आपके द्वारा अभी तक कोई संपत्ति सूचीबद्ध नहीं की गई है।"
  }
};

function resolveImageUrl(imagePath?: string | null): string {
  if (!imagePath) return 'https://via.placeholder.com/400x200?text=No+Photo';
  if (imagePath.startsWith('data:') || imagePath.startsWith('http://') || imagePath.startsWith('https://')) {
    return imagePath;
  }
  const cleanPath = imagePath.startsWith('/') ? imagePath.slice(1) : imagePath;
  return `${BACKEND_URL}/${cleanPath}`;
}

export default function DashboardPage() {
  const router = useRouter();

  // User & State initialization
  const [currentUser, setCurrentUser] = useState<UserProfile>({ name: 'User', email: 'user@example.com' });
  const [currentRole, setCurrentRole] = useState<'traveler' | 'host'>('traveler');
  const [currentLang, setCurrentLang] = useState<Language>('en');
  const [editProfileName, setEditProfileName] = useState('');

  // Data states
  const [upcomingBookings, setUpcomingBookings] = useState<Booking[]>([]);
  const [pastBookings, setPastBookings] = useState<Booking[]>([]);
  const [hostProperties, setHostProperties] = useState<Property[]>([]);
  const [calendarDrafts, setCalendarDrafts] = useState<Record<string, { roomTypeId: string; importUrl: string }>>({});
  const [calendarConnections, setCalendarConnections] = useState<Record<string, any[]>>({});
  const [calendarBusy, setCalendarBusy] = useState<string>('');
  const [calendarMessage, setCalendarMessage] = useState<Record<string, string>>({});
  const [hostReservations, setHostReservations] = useState<Booking[]>([]);
  const [monthlyIncome, setMonthlyIncome] = useState<number>(0);
  const [hostRating, setHostRating] = useState<number>(0);

  // Loading states
  const [loadingTraveler, setLoadingTraveler] = useState(true);
  const [loadingHostProps, setLoadingHostProps] = useState(true);
  const [loadingReservations, setLoadingReservations] = useState(true);

  // Modals state
  const [isReceiptModalOpen, setIsReceiptModalOpen] = useState(false);
  const [isMessageModalOpen, setIsMessageModalOpen] = useState(false);
  const [isHostAgreementOpen, setIsHostAgreementOpen] = useState(false);
  const [hostAgreement, setHostAgreement] = useState<any | null>(null);
  const [hostAgreementTerms, setHostAgreementTerms] = useState<any[]>([]);
  const [hostAgreementConfig, setHostAgreementConfig] = useState<any>({});
  const [hostAgreementLoading, setHostAgreementLoading] = useState(false);
  const [hostAgreementAccepting, setHostAgreementAccepting] = useState(false);
  const [hostAgreementStarting, setHostAgreementStarting] = useState(false);
  const [hostAgreementConfirmed, setHostAgreementConfirmed] = useState(false);
  const [hostAgreementError, setHostAgreementError] = useState('');

  // Chat State
  const [activeChat, setActiveChat] = useState<{ guestName: string; propTitle: string; guestPhone: string }>({
    guestName: '',
    propTitle: '',
    guestPhone: ''
  });
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);
  const [chatInputText, setChatInputText] = useState('');
  const chatHistoryRef = useRef<HTMLDivElement>(null);
  const chatPollInterval = useRef<NodeJS.Timeout | null>(null);

  const t = dictionary[currentLang] || dictionary.en;

  // Mount/Auth Check + strong session security.
  //
  // Security model:
  // 1. Authentication is accepted from sessionStorage only.
  // 2. A browser-session marker is created when the dashboard is opened.
  // 3. A fresh browser/window instance must not silently restore an old login.
  // 4. 30 minutes of inactivity logs the user out.
  // 5. The timer survives refreshes because the last-activity timestamp is
  //    kept in sessionStorage.
  // 6. When the page becomes visible again, the session is checked immediately.
  useEffect(() => {
    const TOKEN_KEY = 'token';
    const PROFILE_KEY = 'userProfile';
    const ROLE_KEY = 'activeDashboardRole';
    const LAST_ACTIVITY_KEY = 'stayguwahati_last_activity';
    const SESSION_ID_KEY = 'stayguwahati_browser_session';
    const SESSION_STARTED_KEY = 'stayguwahati_session_started';

    const token = sessionStorage.getItem(TOKEN_KEY);

    if (!token) {
      router.replace('/login');
      return;
    }

    // A session identifier exists only for this browser tab/session.
    // Do not copy authentication from localStorage.
    let sessionId = sessionStorage.getItem(SESSION_ID_KEY);

    if (!sessionId) {
      sessionId =
        typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
          ? crypto.randomUUID()
          : `${Date.now()}-${Math.random().toString(36).slice(2)}`;

      sessionStorage.setItem(SESSION_ID_KEY, sessionId);
      sessionStorage.setItem(SESSION_STARTED_KEY, String(Date.now()));
    }

    const savedProfile = sessionStorage.getItem(PROFILE_KEY);

    if (savedProfile) {
      try {
        const parsed = JSON.parse(savedProfile);
        setCurrentUser(parsed);
        setEditProfileName(parsed.name || '');
      } catch (e) {
        console.error(e);
      }
    }

    const savedRole =
      (sessionStorage.getItem(ROLE_KEY) as 'traveler' | 'host') || 'traveler';
    setCurrentRole(savedRole);

    const savedLang =
      (localStorage.getItem('preferredLanguage') as Language) || 'en';
    setCurrentLang(savedLang);

    const now = Date.now();
    const existingLastActivity = Number(
      sessionStorage.getItem(LAST_ACTIVITY_KEY) || '0'
    );

    if (
      !Number.isFinite(existingLastActivity) ||
      existingLastActivity <= 0
    ) {
      sessionStorage.setItem(LAST_ACTIVITY_KEY, String(now));
    }

    const getLastActivity = () => {
      const value = Number(
        sessionStorage.getItem(LAST_ACTIVITY_KEY) || '0'
      );

      return Number.isFinite(value) && value > 0 ? value : Date.now();
    };

    const forceLogout = () => {
      sessionStorage.removeItem(TOKEN_KEY);
      sessionStorage.removeItem(PROFILE_KEY);
      sessionStorage.removeItem(ROLE_KEY);
      sessionStorage.removeItem(LAST_ACTIVITY_KEY);
      sessionStorage.removeItem(SESSION_ID_KEY);
      sessionStorage.removeItem(SESSION_STARTED_KEY);

      // Remove any legacy persistent authentication values.
      localStorage.removeItem(TOKEN_KEY);
      localStorage.removeItem(PROFILE_KEY);
      localStorage.removeItem(ROLE_KEY);

      router.replace('/login');
    };

    let lastRecordedActivity = getLastActivity();

    const recordActivity = () => {
      if (!sessionStorage.getItem(TOKEN_KEY)) {
        forceLogout();
        return;
      }

      const currentTime = Date.now();

      // Throttle writes while still treating the user as active.
      if (currentTime - lastRecordedActivity >= 5000) {
        lastRecordedActivity = currentTime;
        sessionStorage.setItem(
          LAST_ACTIVITY_KEY,
          String(currentTime)
        );
      }
    };

    const activityEvents: Array<keyof WindowEventMap> = [
      'mousedown',
      'mousemove',
      'keydown',
      'touchstart',
      'touchmove',
      'scroll',
      'click',
      'pointerdown',
      'wheel',
    ];

    activityEvents.forEach((eventName) => {
      window.addEventListener(eventName, recordActivity, {
        passive: true,
      });
    });

    // Detect tab/window lifecycle changes. If the page is restored after
    // being hidden for longer than the timeout, the session is terminated.
    const checkSession = () => {
      const currentToken = sessionStorage.getItem(TOKEN_KEY);

      if (!currentToken) {
        forceLogout();
        return;
      }

      if (Date.now() - getLastActivity() >= INACTIVITY_TIMEOUT_MS) {
        forceLogout();
      }
    };

    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        checkSession();
      }
    };

    const handlePageShow = () => {
      checkSession();
    };

    const handleFocus = () => {
      checkSession();
    };

    document.addEventListener(
      'visibilitychange',
      handleVisibilityChange
    );
    window.addEventListener('pageshow', handlePageShow);
    window.addEventListener('focus', handleFocus);

    const inactivityTimer = window.setInterval(
      checkSession,
      INACTIVITY_CHECK_INTERVAL_MS
    );

    return () => {
      activityEvents.forEach((eventName) => {
        window.removeEventListener(eventName, recordActivity);
      });

      document.removeEventListener(
        'visibilitychange',
        handleVisibilityChange
      );
      window.removeEventListener('pageshow', handlePageShow);
      window.removeEventListener('focus', handleFocus);

      window.clearInterval(inactivityTimer);
    };
  }, [router]);

  // Unified Logout Handler
  const handleLogOut = () => {
    sessionStorage.clear();

    // Remove legacy persistent authentication data as well.
    localStorage.removeItem('token');
    localStorage.removeItem('userProfile');
    localStorage.removeItem('activeDashboardRole');

    router.replace('/login');
  };

  const getSessionToken = () => sessionStorage.getItem('token') || '';

  const handleAuthFailure = (response: Response) => {
    if (response.status === 401 || response.status === 403) {
      handleLogOut();
      return true;
    }
    return false;
  };

  // Fetch traveler bookings
  const fetchTravelerBookings = async () => {
    setLoadingTraveler(true);
    try {
      const token = getSessionToken();
      if (!token) {
        handleLogOut();
        return;
      }

      const res = await fetch(`${BACKEND_URL}/api/bookings`, {
        cache: 'no-store',
        headers: { Authorization: `Bearer ${token}` },
      });

      if (handleAuthFailure(res)) return;

      let userBookings: Booking[] = [];

      if (res.ok) {
        const data = await res.json();
        const rawBookings: Booking[] = data.success && Array.isArray(data.data) ? data.data : Array.isArray(data) ? data : [];

        const userEmail = (currentUser.email || '').toLowerCase().trim();
        userBookings = rawBookings.filter((b) => {
          const bEmail = (b.email || b.guestEmail || b.userEmail || '').toLowerCase().trim();
          return bEmail === userEmail;
        });
      }

      const today = new Date();
      const upcoming: Booking[] = [];
      const past: Booking[] = [];

      userBookings.forEach((b) => {
        const checkInDate = new Date(
          b.checkInDate || b.checkIn || (b.dates ? b.dates.split(' to ')[0] : null) || b.createdAt || ''
        );

        if (checkInDate >= today) {
          upcoming.push(b);
        } else {
          past.push(b);
        }
      });

      setUpcomingBookings(upcoming);
      setPastBookings(past);
    } catch (err) {
      console.error('Failed to load traveler bookings:', err);
    } finally {
      setLoadingTraveler(false);
    }
  };

  const normalizeEmail = (value: unknown) =>
    String(value || '').trim().toLowerCase();

  const getPropertyHostEmail = (property: Property) =>
    normalizeEmail(
      property.host?.email ||
      property.hostEmail ||
      property.ownerEmail ||
      property.userEmail
    );

  const getBookingPropertyId = (booking: Booking) =>
    String(
      booking.propertyId?._id ||
      booking.propertyId?.id ||
      booking.propertyId ||
      booking.homestayId?._id ||
      booking.homestayId?.id ||
      booking.homestayId ||
      booking.property?._id ||
      booking.property?.id ||
      booking.property ||
      ''
    );

  // Fetch Host Reservations
  const fetchHostReservations = async (propsList: Property[]) => {
    setLoadingReservations(true);

    try {
      const token = getSessionToken();
      if (!token) {
        handleLogOut();
        return;
      }

      const res = await fetch(`${BACKEND_URL}/api/bookings`, {
        cache: 'no-store',
        headers: { Authorization: `Bearer ${token}` },
      });

      if (handleAuthFailure(res)) return;

      let allBookings: Booking[] = [];

      if (res.ok) {
        const data = await res.json();
        allBookings =
          data.success && Array.isArray(data.data)
            ? data.data
            : Array.isArray(data)
              ? data
              : [];
      }

      const hostEmail = normalizeEmail(currentUser.email);
      const hostPropertyIds = new Set(
        propsList
          .map((p) => String(p._id || p.id || ''))
          .filter(Boolean)
      );

      const reservations = allBookings.filter((booking) => {
        const bookingPropertyId = getBookingPropertyId(booking);
        const bookingHostEmail = normalizeEmail(
          booking.hostEmail || booking.ownerEmail
        );

        return (
          (bookingPropertyId && hostPropertyIds.has(bookingPropertyId)) ||
          (bookingHostEmail && bookingHostEmail === hostEmail)
        );
      });

      // Keep the pipeline meaningful: show requested, confirmed,
      // completed and cancelled/rejected records, but exclude unrelated data.
      setHostReservations(
        reservations.sort((a, b) => {
          const aDate = new Date(a.checkInDate || a.checkIn || a.createdAt || '').getTime();
          const bDate = new Date(b.checkInDate || b.checkIn || b.createdAt || '').getTime();
          return bDate - aDate;
        })
      );

      // Income is based only on confirmed/completed stays.
      const now = new Date();
      const currentMonth = now.getMonth();
      const currentYear = now.getFullYear();

      const monthlyEarnings = reservations.reduce((sum, booking) => {
        const status = normalizeEmail(booking.status);

        if (status !== 'confirmed' && status !== 'completed') {
          return sum;
        }

        const bookingDate = new Date(
          booking.checkInDate ||
          booking.checkIn ||
          booking.createdAt ||
          (booking.dates ? booking.dates.split(' to ')[0] : '')
        );

        const isThisMonth =
          !Number.isNaN(bookingDate.getTime()) &&
          bookingDate.getMonth() === currentMonth &&
          bookingDate.getFullYear() === currentYear;

        const payout = Number(
          booking.totalPrice ||
          booking.payout ||
          booking.price ||
          0
        );

        return isThisMonth ? sum + payout : sum;
      }, 0);

      setMonthlyIncome(monthlyEarnings);
    } catch (err) {
      console.error('Failed to load host reservations:', err);
      setHostReservations([]);
      setMonthlyIncome(0);
    } finally {
      setLoadingReservations(false);
    }
  };

  const loadCalendarConnections = async (propertyId: string) => {
    const token = getSessionToken();
    if (!token) return;
    try {
      const response = await fetch(`${BACKEND_URL}/api/calendar/properties/${propertyId}`, { headers: { Authorization: `Bearer ${token}` } });
      if (!response.ok) return;
      const data = await response.json();
      if (data.success) setCalendarConnections(prev => ({ ...prev, [propertyId]: data.data || [] }));
    } catch { /* calendar controls remain usable if the request is retried */ }
  };

  const connectAirbnbCalendar = async (propertyId: string) => {
    const draft = calendarDrafts[propertyId];
    if (!draft?.roomTypeId || !draft.importUrl.trim()) {
      setCalendarMessage(prev => ({ ...prev, [propertyId]: 'Choose a room category and paste its Airbnb iCal export link.' }));
      return;
    }
    const token = getSessionToken();
    if (!token) return;
    setCalendarBusy(propertyId); setCalendarMessage(prev => ({ ...prev, [propertyId]: '' }));
    try {
      const response = await fetch(`${BACKEND_URL}/api/calendar/properties/${propertyId}/connect`, {
        method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify(draft)
      });
      const data = await response.json();
      if (!response.ok || !data.success) throw new Error(data.message || 'Unable to connect calendar.');
      setCalendarMessage(prev => ({ ...prev, [propertyId]: 'Airbnb calendar connected and synced.' }));
      setCalendarDrafts(prev => ({ ...prev, [propertyId]: { ...prev[propertyId], importUrl: '' } }));
      await loadCalendarConnections(propertyId);
    } catch (error: any) { setCalendarMessage(prev => ({ ...prev, [propertyId]: error.message || 'Calendar connection failed.' })); }
    finally { setCalendarBusy(''); }
  };

  const syncAirbnbCalendar = async (propertyId: string, connectionId: string) => {
    const token = getSessionToken(); if (!token) return;
    setCalendarBusy(connectionId);
    try {
      const response = await fetch(`${BACKEND_URL}/api/calendar/connections/${connectionId}/sync`, { method: 'POST', headers: { Authorization: `Bearer ${token}` } });
      const data = await response.json();
      if (!response.ok || !data.success) throw new Error(data.message || 'Sync failed.');
      setCalendarMessage(prev => ({ ...prev, [propertyId]: `Synced successfully. ${data.importedEvents || 0} calendar events imported.` }));
      await loadCalendarConnections(propertyId);
    } catch (error: any) { setCalendarMessage(prev => ({ ...prev, [propertyId]: error.message || 'Sync failed.' })); }
    finally { setCalendarBusy(''); }
  };

  const disconnectAirbnbCalendar = async (propertyId: string, connectionId: string) => {
    if (!window.confirm('Disconnect this Airbnb calendar? Imported blocked dates will be removed.')) return;
    const token = getSessionToken(); if (!token) return;
    setCalendarBusy(connectionId);
    try {
      const response = await fetch(`${BACKEND_URL}/api/calendar/connections/${connectionId}`, { method: 'DELETE', headers: { Authorization: `Bearer ${token}` } });
      const data = await response.json();
      if (!response.ok || !data.success) throw new Error(data.message || 'Unable to disconnect.');
      await loadCalendarConnections(propertyId);
    } catch (error: any) { setCalendarMessage(prev => ({ ...prev, [propertyId]: error.message || 'Unable to disconnect.' })); }
    finally { setCalendarBusy(''); }
  };

  const viewGuestIdentityDocument = async (booking: Booking) => {
    const bookingId = String(booking._id || booking.id || '');
    const token = getSessionToken();
    if (!bookingId || !token) return;
    const documentWindow = window.open('about:blank', '_blank');
    try {
      const response = await fetch(`${BACKEND_URL}/api/bookings/${bookingId}/identity-document`, { headers: { Authorization: `Bearer ${token}` }, cache: 'no-store' });
      if (!response.ok) {
        const data = await response.json().catch(() => ({}));
        throw new Error(data.message || 'Unable to open guest ID.');
      }
      const blob = await response.blob();
      const objectUrl = URL.createObjectURL(blob);
      if (documentWindow) documentWindow.location.href = objectUrl;
      else {
        const link = document.createElement('a');
        link.href = objectUrl;
        link.target = '_blank';
        link.rel = 'noopener noreferrer';
        link.click();
      }
      window.setTimeout(() => URL.revokeObjectURL(objectUrl), 60_000);
    } catch (error: any) {
      if (documentWindow && !documentWindow.closed) documentWindow.close();
      window.alert(error.message || 'Unable to open guest ID.');
    }
  };

  const updateGuestIdentityStatus = async (booking: Booking, status: 'verified' | 'rejected') => {
    const bookingId = String(booking._id || booking.id || '');
    const token = getSessionToken();
    if (!bookingId || !token) return;
    const prompt = status === 'verified' ? 'Mark this guest ID as verified?' : 'Reject this guest ID?';
    if (!window.confirm(prompt)) return;
    try {
      const response = await fetch(`${BACKEND_URL}/api/bookings/${bookingId}/identity-verification`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ status })
      });
      const data = await response.json();
      if (!response.ok || !data.success) throw new Error(data.message || 'Unable to update ID verification.');
      await fetchHostReservations(hostProperties);
    } catch (error: any) {
      window.alert(error.message || 'Unable to update ID verification.');
    }
  };

  // Fetch all properties owned by the logged-in host.
  // The backend defaults /api/properties to approved listings, so we query
  // all moderation states and then match the nested host.email locally.
  const fetchHostProperties = async () => {
    setLoadingHostProps(true);

    try {
      const hostEmail = normalizeEmail(currentUser.email);
      const token = getSessionToken();

      if (!token) {
        handleLogOut();
        return;
      }

      const headers = { Authorization: `Bearer ${token}` };

      const statuses = ['approved', 'pending', 'rejected'];

      const responses = await Promise.all(
        statuses.map((status) =>
          fetch(
            `${BACKEND_URL}/api/properties?status=${encodeURIComponent(status)}`,
            { headers }
          )
        )
      );

      if (responses.some(handleAuthFailure)) return;

      const results = await Promise.all(
        responses.map(async (response) => {
          if (!response.ok) return [];
          const data = await response.json();
          return data.success && Array.isArray(data.data)
            ? data.data
            : Array.isArray(data)
              ? data
              : [];
        })
      );

      const allProperties = results.flat();

      // De-duplicate in case the API returns duplicates.
      const uniqueProperties = Array.from(
        new Map(
          allProperties.map((property: Property) => [
            String(property._id || property.id),
            property,
          ])
        ).values()
      );

      const ownedProperties = uniqueProperties.filter(
        (property: Property) =>
          getPropertyHostEmail(property) === hostEmail
      );

      setHostProperties(ownedProperties);

      const ratedProperties = ownedProperties.filter(
        (property) => Number(property.rating) > 0
      );

      const averageRating = ratedProperties.length
        ? ratedProperties.reduce(
            (sum, property) => sum + Number(property.rating || 0),
            0
          ) / ratedProperties.length
        : 0;

      setHostRating(Number(averageRating.toFixed(1)));
      await fetchHostReservations(ownedProperties);
    } catch (err) {
      console.error('Failed to load host properties:', err);
      setHostProperties([]);
      setHostReservations([]);
      setMonthlyIncome(0);
    } finally {
      setLoadingHostProps(false);
    }
  };

  // Host Partnership Agreement
  const fetchHostAgreement = async () => {
    if (!currentUser.email) return;
    setHostAgreementLoading(true);
    setHostAgreementError('');
    try {
      const token = sessionStorage.getItem('token') || '';
      const response = await fetch(`${BACKEND_URL}/api/host-agreement`, {
        headers: token ? { Authorization: `Bearer ${token}` } : undefined,
        cache: 'no-store',
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok || !result.success) {
        throw new Error(result.message || 'Unable to load the Host Partnership Agreement.');
      }
      setHostAgreement(result.data?.agreement || null);
      setHostAgreementTerms(Array.isArray(result.data?.terms) ? result.data.terms : []);
      setHostAgreementConfig(result.data?.config || {});
    } catch (error: any) {
      console.error('Failed to load host partnership agreement:', error);
      setHostAgreementError(error?.message || 'Unable to load the agreement.');
    } finally {
      setHostAgreementLoading(false);
    }
  };

  const initiateHostAgreement = async () => {
    setHostAgreementStarting(true);
    setHostAgreementError('');
    try {
      const token = sessionStorage.getItem('token') || '';
      const response = await fetch(`${BACKEND_URL}/api/host-agreement/initiate`, {
        method: 'POST',
        headers: token ? { Authorization: `Bearer ${token}` } : undefined,
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok || !result.success) {
        throw new Error(result.message || 'Unable to start host onboarding.');
      }
      await fetchHostAgreement();
      setHostAgreementConfirmed(false);
      setIsHostAgreementOpen(true);
    } catch (error: any) {
      console.error('Failed to start host onboarding:', error);
      setHostAgreementError(error?.message || 'Unable to start host onboarding.');
    } finally {
      setHostAgreementStarting(false);
    }
  };

  const acceptHostAgreement = async () => {
    if (!hostAgreement || !hostAgreementConfirmed) return;
    setHostAgreementAccepting(true);
    setHostAgreementError('');
    try {
      const token = sessionStorage.getItem('token') || '';
      const response = await fetch(`${BACKEND_URL}/api/host-agreement/accept`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          agreementVersion: hostAgreement.version,
          confirmed: true,
        }),
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok || !result.success) {
        throw new Error(result.message || 'Unable to record agreement acceptance.');
      }
      setHostAgreement(result.data || null);
      setHostAgreementConfirmed(false);
      setIsHostAgreementOpen(false);
      alert('Host Partnership Agreement accepted successfully.');
    } catch (error: any) {
      console.error('Failed to accept host partnership agreement:', error);
      setHostAgreementError(error?.message || 'Unable to record agreement acceptance.');
    } finally {
      setHostAgreementAccepting(false);
    }
  };

  // Load Data based on Current Role
  useEffect(() => {
    if (!currentUser.email) return;

    if (currentRole === 'host') {
      fetchHostProperties();
      fetchHostAgreement();
    } else {
      fetchTravelerBookings();
    }
  }, [currentRole, currentUser.email]);

  // Mode Switch
  const toggleUserRole = () => {
    const nextRole = currentRole === 'traveler' ? 'host' : 'traveler';
    setCurrentRole(nextRole);
    sessionStorage.setItem('activeDashboardRole', nextRole);
  };

  // Language Switch
  const handleLangChange = (lang: Language) => {
    setCurrentLang(lang);
    localStorage.setItem('preferredLanguage', lang);
  };

  // Save Profile
  const saveProfileChanges = () => {
    const newName = editProfileName.trim();
    if (newName) {
      const updated = { ...currentUser, name: newName };
      setCurrentUser(updated);
      sessionStorage.setItem('userProfile', JSON.stringify(updated));
      localStorage.removeItem('userProfile');
      alert('Profile updated successfully!');
    }
  };

  // Chat Polling
  const fetchHostMessages = async () => {
    if (!activeChat.guestName || !activeChat.propTitle) return;
    try {
      const token = getSessionToken();
      if (!token) {
        handleLogOut();
        return;
      }

      const response = await fetch(
        `${BACKEND_URL}/api/messages?propertyTitle=${encodeURIComponent(
          activeChat.propTitle
        )}&guestName=${encodeURIComponent(activeChat.guestName)}`
        , {
          headers: { Authorization: `Bearer ${token}` },
          cache: 'no-store',
        }
      );

      if (handleAuthFailure(response)) return;

      if (response.ok) {
        const result = await response.json();
        if (result.success && Array.isArray(result.data)) {
          setChatMessages(result.data);
        }
      }
    } catch (err) {
      console.error('Error fetching modal messages:', err);
    }
  };

  // Auto scroll chat
  useEffect(() => {
    if (chatHistoryRef.current) {
      chatHistoryRef.current.scrollTop = chatHistoryRef.current.scrollHeight;
    }
  }, [chatMessages]);

  const openMessageModal = (guestName: string, propTitle: string, guestPhone: string) => {
    setActiveChat({
      guestName: guestName || 'Guest',
      propTitle: propTitle || 'Property',
      guestPhone: guestPhone || ''
    });
    setChatMessages([]);
    setIsMessageModalOpen(true);
  };

  useEffect(() => {
    if (isMessageModalOpen) {
      fetchHostMessages();
      if (chatPollInterval.current) clearInterval(chatPollInterval.current);
      chatPollInterval.current = setInterval(fetchHostMessages, 1500);
    } else {
      if (chatPollInterval.current) {
        clearInterval(chatPollInterval.current);
        chatPollInterval.current = null;
      }
    }

    return () => {
      if (chatPollInterval.current) clearInterval(chatPollInterval.current);
    };
  }, [isMessageModalOpen, activeChat]);

  const sendGuestMessage = async (e: FormEvent) => {
    e.preventDefault();
    const messageText = chatInputText.trim();
    if (!messageText) return;

    setChatInputText('');

    try {
      const token = getSessionToken();
      if (!token) {
        handleLogOut();
        return;
      }

      const response = await fetch(`${BACKEND_URL}/api/messages`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          recipientPhone: activeChat.guestPhone,
          guestName: activeChat.guestName,
          propertyTitle: activeChat.propTitle,
          senderName: currentUser.name || currentUser.email || 'Host',
          message: messageText
        })
      });

      if (handleAuthFailure(response)) return;
      if (!response.ok) {
        const result = await response.json().catch(() => ({}));
        window.alert(result.message || result.error || 'Unable to send message.');
        return;
      }

      fetchHostMessages();
    } catch (err) {
      console.error('Failed to send message:', err);
    }
  };

  const renderBookingCard = (b: Booking, statusText: string) => {
    const rawPhoto =
      b.image ||
      b.propertyImage ||
      b.propertyId?.image ||
      b.propertyId?.imageUrl ||
      (Array.isArray(b.propertyId?.images) ? b.propertyId.images[0] : null) ||
      (Array.isArray(b.propertyId?.photos) ? b.propertyId.photos[0] : null) ||
      b.homestayId?.image ||
      (Array.isArray(b.homestayId?.images) ? b.homestayId.images[0] : null) ||
      (Array.isArray(b.homestayId?.photos) ? b.homestayId.photos[0] : null) ||
      (Array.isArray(b.images) ? b.images[0] : null);

    const image = resolveImageUrl(rawPhoto);
    const title = b.propertyName || b.propertyId?.title || b.homestayId?.title || b.title || 'StayGuwahati Property';
    const location = b.location || b.propertyId?.location || b.homestayId?.location || 'Guwahati';
    const price = b.totalPrice || b.price || b.propertyId?.price || b.homestayId?.price || 0;
    const dates = b.dates || `${b.checkInDate || b.checkIn || ''} → ${b.checkOutDate || b.checkOut || ''}`;

    return (
      <div
        key={b._id || b.id || Math.random()}
        className="group bg-white border border-[#cbd7d1]/80 rounded-2xl shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300 overflow-hidden flex flex-col"
      >
        <div className="relative w-full h-48 bg-gray-100 overflow-hidden">
          <img
            src={image}
            alt={title}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
            onError={(e) => {
              (e.target as HTMLImageElement).src = 'https://via.placeholder.com/400x250?text=No+Preview';
            }}
          />
          <span className="absolute top-3 left-3 px-3 py-1 text-[11px] font-semibold rounded-full bg-white/95 backdrop-blur-md border border-[#cbd7d1]/80 text-teal-800 shadow-sm">
            {statusText}
          </span>
        </div>

        <div className="p-5 flex flex-col flex-grow justify-between gap-3">
          <div>
            <div className="flex items-center gap-1.5 text-xs text-[#28655c] font-medium mb-1">
              <MapPin className="w-3 h-3 text-[#28655c]" />
              <span>{location}</span>
            </div>
            <h3 className="font-bold text-gray-900 text-base group-hover:text-[#28655c] transition-colors line-clamp-1">
              {title}
            </h3>
            <p className="text-xs text-gray-500 mt-2 flex items-center gap-1.5">
              <Calendar className="w-3.5 h-3.5 text-gray-400" />
              <span>{dates}</span>
            </p>
          </div>

          <div className="pt-3 border-t border-[#d7dfda] flex items-center justify-between mt-auto">
            <div>
              <span className="text-[10px] text-gray-400 uppercase tracking-wider block">Total Paid</span>
              <span className="text-base font-extrabold text-teal-800">₹{price}</span>
            </div>

            <button
              onClick={() => setIsReceiptModalOpen(true)}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#28655c] hover:text-teal-800 transition-colors group/btn"
            >
              <span>View Receipt</span>
              <ArrowRight className="w-3 h-3 group-hover/btn:translate-x-0.5 transition-transform" />
            </button>
          </div>
        </div>
      </div>
    );
  };

  const userInitial = (currentUser.name || 'U')[0].toUpperCase();

  return (
    <div className="bg-[#f6f3ed] min-h-screen font-sans flex flex-col justify-between">
      {/* Header */}
      <header className="bg-[#f6f3ed]/95 backdrop-blur-md shadow-xs border-b border-[#d7dfda] sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-2.5 sm:py-3.5 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2.5 sm:gap-4">
          {/* Logo & Mobile Avatar */}
          <div className="flex items-center justify-between w-full sm:w-auto">
            <Link href="/" className="flex items-center gap-2">
              <Home className="w-5 h-5 sm:w-6 sm:h-6 text-[#28655c]" />
              <span className="text-lg sm:text-xl font-bold text-teal-800">StayGuwahati</span>
            </Link>

            <div className="flex sm:hidden items-center gap-2">
              <div className="w-7 h-7 rounded-full bg-[#f3bd2f] text-[#173f3a] hover:bg-[#ffd35a] flex items-center justify-center font-bold text-xs shadow-xs">
                {userInitial}
              </div>
              <button
                onClick={handleLogOut}
                className="text-gray-400 hover:text-rose-600 text-sm p-1 transition cursor-pointer"
                title="Sign Out"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          </div>

          <nav className="hidden lg:flex items-center gap-6 text-xs font-semibold text-gray-600">
            <Link href="/" className="hover:text-[#28655c] transition">Home</Link>
            <Link href="/explore" className="hover:text-[#28655c] transition">Explore</Link>
            <Link href="/list-property" className="hover:text-[#28655c] transition">List a stay</Link>
            <Link href="/support" className="hover:text-[#28655c] transition">Support</Link>
          </nav>

          {/* Language, Role Switcher & Desktop Avatar */}
          <div className="flex items-center justify-between sm:justify-end gap-2.5 w-full sm:w-auto">
            <select
              value={currentLang}
              onChange={(e) => handleLangChange(e.target.value as Language)}
              className="bg-gray-50 border border-[#cbd7d1] text-xs font-semibold text-gray-700 rounded-xl p-2 focus:outline-none focus:border-teal-500 cursor-pointer transition shrink-0"
            >
              <option value="en">English</option>
              <option value="as">অসমীয়া (Assamese)</option>
              <option value="hi">हिंदी (Hindi)</option>
            </select>

            <button
              onClick={toggleUserRole}
              className="bg-[#e6f0ea] hover:bg-[#dceae4] text-[#28655c] font-semibold px-3 py-2 rounded-xl text-xs transition border border-[#b9d2c8] flex items-center gap-1.5 shrink-0"
            >
              {currentRole === 'traveler' ? (
                <>
                  <Building2 className="w-3.5 h-3.5" />
                  <span>{t.switchHost}</span>
                </>
              ) : (
                <>
                  <Plane className="w-3.5 h-3.5" />
                  <span>{t.switchTraveler}</span>
                </>
              )}
            </button>

            <div className="hidden sm:block h-6 w-px bg-gray-200 my-auto ml-1" />

            <div className="hidden sm:flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-full bg-[#f3bd2f] text-[#173f3a] hover:bg-[#ffd35a] flex items-center justify-center font-bold text-xs sm:text-sm shadow-xs">
                {userInitial}
              </div>
              <span className="text-xs font-bold text-gray-700">{currentUser.name || 'User'}</span>
              <button
                onClick={handleLogOut}
                className="text-gray-400 hover:text-rose-600 text-sm pl-1 transition cursor-pointer"
                title="Sign Out"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-3 sm:p-6 lg:p-8">
        <div className="mb-7 sm:mb-9 rounded-[28px] bg-gradient-to-br from-[#103b36] via-[#173f3a] to-[#32675f] px-5 py-7 sm:px-9 sm:py-9 border border-[#24564f] shadow-lg flex flex-col sm:flex-row justify-between items-start sm:items-center gap-5">
          <div className="min-w-0">
            <div className="inline-flex items-center rounded-full border border-[#7da89d]/40 bg-white/10 px-3 py-1 text-[10px] font-bold tracking-[0.18em] text-[#d9eee6] uppercase mb-3">
              StayGuwahati workspace
            </div>
            <h1 className="text-2xl sm:text-4xl font-bold text-white tracking-tight leading-tight">
              {t.welcome}, <span className="text-[#d9eee6]">{currentUser.name || 'User'}</span>!
            </h1>
            <p className="text-[#d2e0db] text-sm mt-2 max-w-2xl">
              {currentRole === 'host' ? t.subTextHost : t.subTextTraveler}
            </p>
          </div>

          {currentRole === 'host' && (
            <div className="w-full sm:w-auto">
              <Link
                href="/list-property"
                className="w-full sm:w-auto bg-white hover:bg-[#f3f7f5] text-[#123f39] border border-white/80 px-4 py-2.5 sm:py-2 rounded-xl text-xs font-bold transition shadow-md flex items-center justify-center gap-1.5"
              >
                <Plus className="w-4 h-4" />
                <span>{t.listProp}</span>
              </Link>
            </div>
          )}
        </div>

        {/* Traveler Section */}
        {currentRole === 'traveler' && (
          <section className="space-y-6">
            <h2 className="text-base sm:text-lg font-bold text-gray-900 flex items-center gap-2">
              <Plane className="w-4 h-4 text-[#28655c]" /> {t.travelerHead}
            </h2>

            {/* Bookings */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {loadingTraveler ? (
                <p className="text-xs text-gray-400 col-span-full text-center py-6 flex items-center justify-center gap-2">
                  <Loader2 className="w-4 h-4 animate-spin text-[#28655c]" /> Loading your bookings...
                </p>
              ) : upcomingBookings.length === 0 ? (
                <div className="col-span-full bg-white border border-[#d7dfda] p-8 rounded-2xl text-center text-gray-400 text-xs shadow-sm">
                  <Plane className="w-8 h-8 mx-auto mb-2 text-gray-300" />
                  <p>{t.noBookings}</p>
                </div>
              ) : (
                upcomingBookings.map((b) => renderBookingCard(b, t.upcoming))
              )}
            </div>

            {/* Wishlists */}
            <div className="mt-8 sm:mt-12 pt-4">
              <h3 className="text-sm sm:text-base font-bold text-gray-900 flex items-center gap-2 mb-4">
                <Heart className="w-4 h-4 text-rose-500" /> {t.wishlistHead}
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="bg-white border border-[#d7dfda] p-6 rounded-2xl text-center text-gray-400 text-xs shadow-sm col-span-full">
                  <p>{t.noWishlist}</p>
                </div>
              </div>
            </div>

            {/* Past Trips History */}
            <div className="mt-8 sm:mt-12 space-y-4 pt-2">
              <h3 className="text-sm sm:text-base font-bold text-gray-900 flex items-center gap-2">
                <History className="w-4 h-4 text-gray-500" /> {t.historyHead}
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {pastBookings.length === 0 ? (
                  <div className="bg-gray-50 border border-[#d7dfda] p-6 rounded-2xl text-center text-gray-400 text-xs shadow-sm col-span-full">
                    <p>{t.noHistory}</p>
                  </div>
                ) : (
                  pastBookings.map((b) => renderBookingCard(b, t.completed))
                )}
              </div>
            </div>

            {/* Profile Credentials */}
            <div className="mt-8 sm:mt-12 bg-white border border-[#d7dfda] p-4 sm:p-6 rounded-2xl shadow-sm space-y-4">
              <h3 className="text-sm sm:text-base font-bold text-gray-900 flex items-center gap-2">
                <IdCard className="w-4 h-4 text-[#28655c]" /> {t.profileHead}
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                <div>
                  <label className="block text-gray-400 font-medium mb-1">{t.labelName}</label>
                  <input
                    type="text"
                    value={editProfileName}
                    onChange={(e) => setEditProfileName(e.target.value)}
                    className="w-full border border-[#cbd7d1] rounded-xl p-2.5 focus:outline-teal-500 font-medium"
                  />
                </div>
                <div>
                  <label className="block text-gray-400 font-medium mb-1">{t.labelEmail}</label>
                  <input
                    type="email"
                    value={currentUser.email}
                    disabled
                    className="w-full border border-[#cbd7d1] bg-gray-50 text-gray-400 rounded-xl p-2.5 cursor-not-allowed"
                  />
                </div>
              </div>
              <button
                onClick={saveProfileChanges}
                className="w-full sm:w-auto bg-[#173f3a] hover:bg-[#28655c] text-white font-bold px-4 py-2.5 sm:py-2 rounded-xl text-xs transition"
              >
                {t.updateBtn}
              </button>
            </div>
          </section>
        )}

        {/* Host Section */}
        {currentRole === 'host' && (
          <section className="space-y-6">
            <h2 className="text-base sm:text-lg font-bold text-gray-900 flex items-center gap-2">
              <Building2 className="w-4 h-4 text-[#28655c]" /> {t.hostHead}
            </h2>

            {/* Stats Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4 mb-6">
              <div className="bg-white border border-[#d7dfda] p-4 rounded-xl shadow-sm text-center">
                <p className="text-gray-400 text-[10px] uppercase font-bold tracking-wider">{t.incomeLabel}</p>
                <p className="text-lg sm:text-xl font-black text-slate-900 mt-1">
                  ₹{monthlyIncome.toLocaleString('en-IN')}
                </p>
              </div>
              <div className="bg-white border border-[#d7dfda] p-4 rounded-xl shadow-sm text-center">
                <p className="text-gray-400 text-[10px] uppercase font-bold tracking-wider">{t.listingsLabel}</p>
                <p className="text-lg sm:text-xl font-black text-[#28655c] mt-1">
                  {hostProperties.length} Properties
                </p>
              </div>
              <div className="bg-white border border-[#d7dfda] p-4 rounded-xl shadow-sm text-center">
                <p className="text-gray-400 text-[10px] uppercase font-bold tracking-wider">{t.ratingLabel}</p>
                <p className="text-lg sm:text-xl font-black text-amber-500 mt-1 flex items-center justify-center gap-1">
                  {hostRating.toFixed(1)} <Star className="w-3 h-3 fill-amber-500" />
                </p>
              </div>
            </div>

            {/* Host Partnership Agreement */}
            <div className="bg-white border border-[#d7dfda] rounded-2xl shadow-sm p-4 sm:p-6">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 rounded-xl bg-teal-50 text-[#28655c] flex items-center justify-center shrink-0">
                    <FileText className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-sm sm:text-base font-bold text-gray-900">Host Partnership Agreement</h3>
                    <p className="text-xs text-gray-500 mt-1 max-w-2xl">
                      Review the partnership terms covering direct guest payments, StayGuwahati commission, host responsibilities and bookings.
                    </p>
                  </div>
                </div>
                <span className={`self-start rounded-full px-3 py-1 text-[10px] font-black border ${
                  hostAgreement?.status === 'accepted'
                    ? 'bg-emerald-50 text-emerald-700 border-emerald-100'
                    : hostAgreement
                      ? 'bg-amber-50 text-amber-700 border-amber-100'
                      : 'bg-slate-50 text-slate-600 border-slate-200'
                }`}>
                  {hostAgreementLoading ? 'Loading…' : hostAgreement?.status === 'accepted' ? '✓ Agreement Accepted' : hostAgreement ? '⚠ Not Accepted' : 'Not Started'}
                </span>
              </div>

              {hostAgreementError && (
                <div className="mt-4 rounded-xl border border-red-100 bg-red-50 px-4 py-3 text-xs font-semibold text-red-700">
                  {hostAgreementError}
                </div>
              )}

              {hostAgreement && (
                <div className="mt-5 grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div className="rounded-xl bg-slate-50 border border-slate-100 p-3">
                    <p className="text-[9px] uppercase tracking-wider font-black text-slate-400">Commission</p>
                    <p className="mt-1 text-sm font-black text-slate-900">
                      {hostAgreement.commissionRate != null
                        ? `${hostAgreement.commissionRate}%`
                        : `${hostAgreementConfig.foundingHostCommissionRate ?? 8}% founding / ${hostAgreementConfig.standardCommissionRate ?? 10}% standard`}
                    </p>
                  </div>
                  <div className="rounded-xl bg-slate-50 border border-slate-100 p-3">
                    <p className="text-[9px] uppercase tracking-wider font-black text-slate-400">Guest Payment</p>
                    <p className="mt-1 text-sm font-black text-slate-900">Directly to Host</p>
                  </div>
                  <div className="rounded-xl bg-slate-50 border border-slate-100 p-3">
                    <p className="text-[9px] uppercase tracking-wider font-black text-slate-400">Agreement Version</p>
                    <p className="mt-1 text-sm font-black text-slate-900">{hostAgreement.version || 'SG-2026-01'}</p>
                  </div>
                </div>
              )}

              {hostAgreement?.status === 'accepted' && hostAgreement.acceptedAt && (
                <p className="mt-3 text-[11px] text-slate-500">
                  Accepted on {new Date(hostAgreement.acceptedAt).toLocaleString('en-IN')}
                </p>
              )}

              <div className="mt-5 flex flex-col sm:flex-row gap-2">
                {!hostAgreement ? (
                  <button
                    type="button"
                    onClick={initiateHostAgreement}
                    disabled={hostAgreementStarting || hostAgreementLoading}
                    className="rounded-xl bg-[#173f3a] px-4 py-2.5 text-xs font-black text-white hover:bg-[#28655c] disabled:opacity-50"
                  >
                    {hostAgreementStarting ? 'Starting…' : 'Become a Host & View Agreement'}
                  </button>
                ) : (
                  <>
                    <button
                      type="button"
                      onClick={() => {
                        setHostAgreementConfirmed(false);
                        setIsHostAgreementOpen(true);
                      }}
                      disabled={hostAgreementLoading}
                      className="rounded-xl border border-[#b9d2c8] bg-[#e6f0ea] px-4 py-2.5 text-xs font-black text-[#28655c] hover:bg-[#dceae4] disabled:opacity-50"
                    >
                      <span className="inline-flex items-center gap-2"><FileText className="w-3.5 h-3.5" /> View Agreement</span>
                    </button>
                    {hostAgreement.status !== 'accepted' && (
                      <button
                        type="button"
                        onClick={() => {
                          setHostAgreementConfirmed(false);
                          setIsHostAgreementOpen(true);
                        }}
                        disabled={hostAgreementLoading}
                        className="rounded-xl bg-[#173f3a] px-4 py-2.5 text-xs font-black text-white hover:bg-[#28655c] disabled:opacity-50"
                      >
                        I Agree &amp; Accept
                      </button>
                    )}
                  </>
                )}
              </div>
            </div>

            {/* Reservation Control Pipeline */}
            <div className="bg-white border border-[#d7dfda] rounded-2xl shadow-sm p-4 sm:p-6 space-y-4">
              <h3 className="text-sm sm:text-base font-bold text-gray-900 flex items-center gap-2">
                <CalendarCheck className="w-4 h-4 text-[#28655c]" /> {t.pipelineHead}
              </h3>
              <div className="overflow-x-auto -mx-4 sm:mx-0 px-4 sm:px-0">
                <table className="w-full min-w-[600px] text-left text-xs border-collapse">
                  <thead>
                    <tr className="border-b border-[#d7dfda] text-gray-400 font-medium">
                      <th className="pb-3 font-semibold">{t.thG}</th>
                      <th className="pb-3 font-semibold">{t.thP}</th>
                      <th className="pb-3 font-semibold">{t.thD}</th>
                      <th className="pb-3 font-semibold">{t.thPay}</th>
                      <th className="pb-3 font-semibold">{t.thS}</th>
                      <th className="pb-3 font-semibold text-right">{t.thA}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-50 text-gray-700">
                    {loadingReservations ? (
                      <tr>
                        <td colSpan={6} className="text-center py-4 text-xs text-gray-400">
                          <Loader2 className="w-4 h-4 animate-spin inline mr-1 text-[#28655c]" /> Loading pipeline...
                        </td>
                      </tr>
                    ) : hostReservations.length === 0 ? (
                      <tr>
                        <td colSpan={6} className="text-center py-6 text-xs text-gray-400">
                          {t.noReservations}
                        </td>
                      </tr>
                    ) : (
                      hostReservations.map((r, i) => {
                        let rawName = '';
                        if (r.firstName || r.lastName) {
                          rawName = `${r.firstName || ''} ${r.lastName || ''}`.trim();
                        } else {
                          rawName =
                            r.guestName ||
                            r.userName ||
                            r.name ||
                            r.guest ||
                            (typeof r.propertyId === 'object' && r.propertyId?.name) ||
                            r.guestEmail ||
                            r.userEmail ||
                            '';
                        }

                        if (rawName && typeof rawName === 'string' && rawName.includes('@')) {
                          rawName = rawName.split('@')[0];
                        }

                        const formattedName = rawName || 'Valued Guest';
                        const propName = r.propertyName || r.propertyId?.title || r.title || 'Property';
                        const guestPhone = r.phone || r.guestPhone || r.recipientPhone || r.userPhone || '';

                        return (
                          <tr key={r._id || r.id || i} className="hover:bg-[#f0f4f1]/55 transition">
                            <td className="py-3.5 font-bold text-gray-900">{formattedName}</td>
                            <td className="py-3.5 text-gray-600">{propName}</td>
                            <td className="py-3.5 text-gray-500">{r.dates || r.checkInDate || 'N/A'}</td>
                            <td className="py-3.5 font-black text-[#28655c]">
                              ₹{r.totalPrice || r.payout || r.price || 0}
                            </td>
                            <td className="py-3.5">
                              <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold border ${String(r.status || '').toLowerCase() === 'confirmed' ? 'bg-emerald-50 text-emerald-700 border-emerald-100' : String(r.status || '').toLowerCase() === 'rejected' ? 'bg-red-50 text-red-700 border-red-100' : 'bg-amber-50 text-amber-700 border-amber-100'}`}>
                                {r.status || 'Requested'}
                              </span>
                              <div className="mt-2 flex flex-wrap items-center gap-1.5">
                                <span className={`rounded-full px-2 py-1 text-[9px] font-bold ${r.identityVerificationStatus === 'verified' ? 'bg-emerald-50 text-emerald-700' : r.identityVerificationStatus === 'rejected' ? 'bg-red-50 text-red-700' : 'bg-amber-50 text-amber-700'}`}>
                                  ID: {r.identityDocumentId ? (r.identityVerificationStatus || 'pending') : 'not submitted'}
                                </span>
                                {r.identityDocumentId && <button type="button" onClick={() => viewGuestIdentityDocument(r)} className="text-[10px] font-bold text-teal-700 underline">View ID</button>}
                                {r.identityDocumentId && r.identityVerificationStatus !== 'verified' && <button type="button" onClick={() => updateGuestIdentityStatus(r, 'verified')} className="text-[10px] font-bold text-emerald-700 underline">Verify</button>}
                                {r.identityDocumentId && r.identityVerificationStatus !== 'rejected' && <button type="button" onClick={() => updateGuestIdentityStatus(r, 'rejected')} className="text-[10px] font-bold text-red-600 underline">Reject ID</button>}
                              </div>
                            </td>
                            <td className="py-3.5 text-right">
                              <div className="flex flex-wrap justify-end gap-2">
                                {String(r.status || 'Requested').toLowerCase() === 'requested' && (
                                  <>
                                    <button
                                      onClick={async () => {
                                        const token = sessionStorage.getItem('token') || '';
                                        if (!window.confirm(`Accept booking for ${formattedName}?`)) return;
                                        const res = await fetch(`${BACKEND_URL}/api/bookings/${r._id || r.id}/status`, { method: 'PATCH', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` }, body: JSON.stringify({ status: 'Confirmed' }) });
                                        const data = await res.json();
                                        if (!res.ok || !data.success) { window.alert(data.message || 'Unable to accept booking.'); return; }
                                        await fetchHostReservations(hostProperties);
                                      }}
                                      className="rounded-lg bg-emerald-600 px-3 py-1.5 text-[11px] font-black text-white hover:bg-emerald-700"
                                    >✓ Accept</button>
                                    <button
                                      onClick={async () => {
                                        const token = sessionStorage.getItem('token') || '';
                                        if (!window.confirm(`Reject booking for ${formattedName}?`)) return;
                                        const res = await fetch(`${BACKEND_URL}/api/bookings/${r._id || r.id}/status`, { method: 'PATCH', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` }, body: JSON.stringify({ status: 'Rejected' }) });
                                        const data = await res.json();
                                        if (!res.ok || !data.success) { window.alert(data.message || 'Unable to reject booking.'); return; }
                                        await fetchHostReservations(hostProperties);
                                      }}
                                      className="rounded-lg bg-red-50 px-3 py-1.5 text-[11px] font-black text-red-700 ring-1 ring-red-200 hover:bg-red-600 hover:text-white"
                                    >✕ Reject</button>
                                  </>
                                )}
                                <button
                                  onClick={() => openMessageModal(formattedName, propName, guestPhone)}
                                  className="bg-[#e6f0ea] hover:bg-[#28655c] hover:text-white text-[#28655c] border border-[#b9d2c8] px-3 py-1 rounded-lg text-xs font-bold transition inline-flex items-center gap-1.5"
                                >
                                  <MessageSquare className="w-3 h-3" /> {t.msgBtn}
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Active Listings */}
            <div className="pt-4">
              <h3 className="text-sm sm:text-base font-bold text-gray-900 mb-4 flex items-center gap-2">
                <List className="w-4 h-4 text-gray-600" /> {t.activeListHead}
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
                {loadingHostProps ? (
                  <p className="text-xs text-gray-400 col-span-3 text-center py-6 flex items-center justify-center gap-2">
                    <Loader2 className="w-4 h-4 animate-spin text-[#28655c]" /> Loading properties...
                  </p>
                ) : hostProperties.length === 0 ? (
                  <div className="col-span-full bg-white border border-[#d7dfda] p-8 rounded-2xl text-center text-gray-400 text-xs shadow-sm">
                    <Building2 className="w-8 h-8 mx-auto mb-2 text-gray-300" />
                    <p>{t.noProperties}</p>
                  </div>
                ) : (
                  hostProperties.map((p) => (
                    <div
                      key={p._id || p.id || Math.random()}
                      className="bg-white border border-[#d7dfda] rounded-2xl overflow-hidden shadow-sm flex flex-col"
                    >
                      <div
                        className="h-40 bg-gray-200 bg-cover bg-center"
                        style={{
                          backgroundImage: `url('${resolveImageUrl(
                            p.images?.[0] || p.image || p.imageUrl || p.propertyImage
                          )}')`
                        }}
                      />
                      <div className="p-4 flex-1 flex flex-col justify-between">
                        <div>
                          <h3 className="font-bold text-gray-900 text-base">
                            {p.title || p.propertyName || 'Property'}
                          </h3>
                          <p className="text-gray-400 text-xs flex items-center gap-1 mt-1">
                            <MapPin className="w-3 h-3 text-[#28655c]" />{' '}
                            {p.locality || p.location || p.city || p.address || 'Guwahati'}
                          </p>
                        </div>
                        <div className="mt-4 pt-3 border-t border-gray-50">
                          <div className="flex items-center justify-between text-xs text-gray-500">
                            <span>
                              Price: <strong>₹{p.pricePerNight ?? p.price ?? 0} / night</strong>
                            </span>
                            <span className={`font-bold ${
                              String(p.status || '').toLowerCase() === 'approved'
                                ? 'text-emerald-600'
                                : String(p.status || '').toLowerCase() === 'pending'
                                  ? 'text-amber-600'
                                  : 'text-red-600'
                            }`}>
                              {p.status || 'Pending'}
                            </span>
                          </div>

                          <div className="grid grid-cols-2 gap-2 mt-3">
                            <button
                              type="button"
                              onClick={() =>
                                router.push(
                                  `/property-details?id=${encodeURIComponent(String(p._id || p.id || ''))}`
                                )
                              }
                              className="rounded-lg border border-slate-200 px-3 py-2 text-xs font-bold text-slate-700 hover:border-teal-300 hover:text-[#28655c]"
                            >
                              View
                            </button>

                            <button
                              type="button"
                              onClick={() =>
                                router.push(
                                  `/edit-property?id=${encodeURIComponent(String(p._id || p.id || ''))}`
                                )
                              }
                              className="rounded-lg bg-teal-600 px-3 py-2 text-xs font-black text-white hover:bg-teal-700"
                            >
                              Edit Listing
                            </button>
                          </div>
                          {Array.isArray(p.roomTypes) && p.roomTypes.length > 0 && (
                            <div className="mt-4 pt-3 border-t border-slate-100 space-y-2">
                              <p className="text-xs font-black text-slate-800">Airbnb calendar sync</p>
                              <p className="text-[11px] text-slate-500">Connect a separate Airbnb calendar for each room category.</p>
                              <select className="w-full rounded-lg border border-slate-200 p-2 text-xs" value={calendarDrafts[String(p._id || p.id)]?.roomTypeId || ''} onChange={e => setCalendarDrafts(prev => ({ ...prev, [String(p._id || p.id)]: { roomTypeId: e.target.value, importUrl: prev[String(p._id || p.id)]?.importUrl || '' } }))}>
                                <option value="">Select room category</option>
                                {p.roomTypes.map(room => <option key={room._id} value={room._id}>{room.name}</option>)}
                              </select>
                              <input type="url" placeholder="Paste Airbnb iCal export URL" className="w-full rounded-lg border border-slate-200 p-2 text-xs" value={calendarDrafts[String(p._id || p.id)]?.importUrl || ''} onChange={e => setCalendarDrafts(prev => ({ ...prev, [String(p._id || p.id)]: { roomTypeId: prev[String(p._id || p.id)]?.roomTypeId || '', importUrl: e.target.value } }))} />
                              <button type="button" disabled={calendarBusy === String(p._id || p.id)} onClick={() => connectAirbnbCalendar(String(p._id || p.id))} className="w-full rounded-lg bg-slate-900 px-3 py-2 text-xs font-bold text-white disabled:opacity-50">{calendarBusy === String(p._id || p.id) ? 'Connecting…' : 'Connect / Update Airbnb Calendar'}</button>
                              {(calendarConnections[String(p._id || p.id)] || []).map((connection: any) => (
                                <div key={connection.id} className="rounded-lg bg-slate-50 border border-slate-100 p-2 space-y-1">
                                  <p className="text-xs font-bold text-slate-800">{connection.roomTypeName} · Connected</p>
                                  <p className="text-[10px] text-slate-500">Last sync: {connection.lastSyncedAt ? new Date(connection.lastSyncedAt).toLocaleString() : 'Not synced yet'}</p>
                                  {connection.lastSyncError && <p className="text-[10px] text-red-600">{connection.lastSyncError}</p>}
                                  <div className="flex flex-wrap gap-2 text-[11px] font-semibold">
                                    <button type="button" onClick={() => syncAirbnbCalendar(String(p._id || p.id), connection.id)} className="text-teal-700">Sync now</button>
                                    <button type="button" onClick={() => navigator.clipboard.writeText(connection.exportUrl).then(() => setCalendarMessage(prev => ({ ...prev, [String(p._id || p.id)]: 'StayGuwahati export link copied.' })))} className="text-teal-700">Copy StayGuwahati feed</button>
                                    <button type="button" onClick={() => disconnectAirbnbCalendar(String(p._id || p.id), connection.id)} className="text-red-600">Disconnect</button>
                                  </div>
                                </div>
                              ))}
                              {calendarMessage[String(p._id || p.id)] && <p className="text-[11px] text-teal-700">{calendarMessage[String(p._id || p.id)]}</p>}
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </section>
        )}

        {/* Host Partnership Agreement Modal */}
        {isHostAgreementOpen && hostAgreement && (
          <div className="fixed inset-0 bg-slate-950/70 backdrop-blur-sm flex items-center justify-center z-[70] p-3 sm:p-5">
            <div className="bg-white rounded-2xl sm:rounded-3xl max-w-3xl w-full max-h-[92vh] shadow-2xl flex flex-col overflow-hidden">
              <div className="sticky top-0 z-10 bg-white border-b border-slate-100 px-5 py-4 sm:px-7 flex items-start justify-between gap-4">
                <div>
                  <p className="text-[10px] uppercase tracking-widest font-black text-teal-600">StayGuwahati</p>
                  <h2 className="text-lg sm:text-xl font-black text-slate-950 mt-1">Host Partnership Agreement</h2>
                  <p className="text-[11px] text-slate-500 mt-1">Version {hostAgreement.version || 'SG-2026-01'}</p>
                </div>
                <button type="button" onClick={() => setIsHostAgreementOpen(false)} className="grid h-9 w-9 place-items-center rounded-xl bg-slate-100 text-slate-500 hover:bg-slate-200" aria-label="Close agreement">
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="overflow-y-auto px-5 py-5 sm:px-7 space-y-5">
                <div className="rounded-2xl border border-teal-100 bg-teal-50 p-4">
                  <div className="flex items-start gap-3">
                    <ShieldCheck className="w-5 h-5 text-teal-700 shrink-0 mt-0.5" />
                    <div className="text-xs text-teal-900 leading-5">
                      <p className="font-black">Your partnership terms</p>
                      <p className="mt-1">Guest accommodation payments are made directly to you. Your applicable StayGuwahati commission rate is recorded with this agreement.</p>
                    </div>
                  </div>
                </div>

                <div className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                    <div><span className="text-slate-400">Host</span><p className="font-black text-slate-900 mt-1">{hostAgreement.hostName || currentUser.name}</p></div>
                    <div><span className="text-slate-400">Email</span><p className="font-black text-slate-900 mt-1 break-all">{hostAgreement.hostEmail || currentUser.email}</p></div>
                    <div><span className="text-slate-400">Commission</span><p className="font-black text-slate-900 mt-1">{hostAgreement.commissionRate != null ? `${hostAgreement.commissionRate}%` : 'Assigned on acceptance'}</p></div>
                    <div><span className="text-slate-400">Guest payment</span><p className="font-black text-slate-900 mt-1">Directly to Host</p></div>
                  </div>
                </div>

                <div className="space-y-5">
                  {hostAgreementTerms.map((term, index) => (
                    <section key={`${term.title}-${index}`}>
                      <h3 className="text-sm font-black text-slate-950">{term.title}</h3>
                      <p className="mt-1.5 text-xs sm:text-sm leading-6 text-slate-600">{term.body}</p>
                    </section>
                  ))}
                </div>

                {hostAgreement.status !== 'accepted' ? (
                  <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4">
                    <label className="flex items-start gap-3 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={hostAgreementConfirmed}
                        onChange={(e) => setHostAgreementConfirmed(e.target.checked)}
                        className="mt-0.5 h-4 w-4 rounded border-slate-300 text-teal-700 focus:ring-teal-500"
                      />
                      <span className="text-xs sm:text-sm leading-5 text-slate-700">
                        I have read the complete Host Partnership Agreement and I agree to its terms, including the direct-to-host payment arrangement and the applicable StayGuwahati commission.
                      </span>
                    </label>
                  </div>
                ) : (
                  <div className="rounded-2xl border border-emerald-100 bg-emerald-50 p-4 text-xs text-emerald-800 font-semibold">
                    ✓ This agreement was accepted electronically on {hostAgreement.acceptedAt ? new Date(hostAgreement.acceptedAt).toLocaleString('en-IN') : 'the recorded acceptance date'}.
                  </div>
                )}

                {hostAgreementError && (
                  <div className="rounded-xl border border-red-100 bg-red-50 px-4 py-3 text-xs font-semibold text-red-700">{hostAgreementError}</div>
                )}
              </div>

              <div className="border-t border-slate-100 bg-white px-5 py-4 sm:px-7 flex flex-col-reverse sm:flex-row sm:justify-end gap-2">
                <button type="button" onClick={() => setIsHostAgreementOpen(false)} className="rounded-xl border border-slate-200 px-5 py-3 text-xs font-bold text-slate-700 hover:bg-slate-50">Close</button>
                {hostAgreement.status !== 'accepted' && (
                  <button
                    type="button"
                    disabled={!hostAgreementConfirmed || hostAgreementAccepting}
                    onClick={acceptHostAgreement}
                    className="rounded-xl bg-[#173f3a] px-5 py-3 text-xs font-black text-white hover:bg-[#28655c] disabled:opacity-50"
                  >
                    {hostAgreementAccepting ? 'Recording Acceptance…' : 'I Agree & Accept'}
                  </button>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Message Modal */}
        {isMessageModalOpen && (
          <div className="fixed inset-0 bg-black/50 backdrop-blur-xs flex items-center justify-center z-50 p-3 sm:p-4">
            <div className="bg-white rounded-2xl max-w-md w-full p-4 sm:p-6 border border-[#d7dfda] shadow-xl space-y-4 flex flex-col h-[480px] sm:h-[500px]">
              <div className="flex justify-between items-center border-b pb-3 border-[#d7dfda]">
                <div>
                  <h3 className="text-sm sm:text-base font-bold text-gray-900">
                    Chat with {activeChat.guestName}
                  </h3>
                  <p className="text-[10px] text-[#28655c] font-semibold">{activeChat.propTitle}</p>
                </div>
                <button
                  onClick={() => setIsMessageModalOpen(false)}
                  className="text-gray-400 hover:text-gray-600 p-1"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div
                ref={chatHistoryRef}
                className="flex-1 overflow-y-auto space-y-3 p-2 bg-gray-50 rounded-xl text-xs border border-[#d7dfda]"
              >
                {chatMessages.length === 0 ? (
                  <p className="text-gray-400 text-center py-4">
                    Conversation started with {activeChat.guestName}.
                  </p>
                ) : (
                  chatMessages.map((msg, idx) => {
                    const currentSenderName = currentUser.name || currentUser.email || 'Host';
                    const isSelf = msg.senderName === currentSenderName || msg.senderName === 'Host';

                    useEffect(() => {
    hostProperties.forEach((property) => {
      const id = String(property._id || property.id || '');
      if (id && !calendarConnections[id]) loadCalendarConnections(id);
    });
  }, [hostProperties]);

  return (
                      <div
                        key={msg._id || idx}
                        className={`flex ${isSelf ? 'justify-end' : 'justify-start'} my-1.5`}
                      >
                        {isSelf ? (
                          <div className="bg-teal-600 text-white px-3 py-2 rounded-2xl rounded-tr-none max-w-[80%] shadow-xs">
                            <p className="text-xs font-medium break-words">{msg.message}</p>
                          </div>
                        ) : (
                          <div className="bg-white text-gray-800 border border-[#cbd7d1] px-3 py-2 rounded-2xl rounded-tl-none max-w-[80%] shadow-xs">
                            <p className="text-[10px] font-bold text-[#28655c] mb-0.5">
                              {msg.senderName || activeChat.guestName}
                            </p>
                            <p className="text-xs font-medium break-words">{msg.message}</p>
                          </div>
                        )}
                      </div>
                    );
                  })
                )}
              </div>

              <form onSubmit={sendGuestMessage} className="flex gap-2 pt-2">
                <input
                  type="text"
                  value={chatInputText}
                  onChange={(e) => setChatInputText(e.target.value)}
                  placeholder="Type a message..."
                  className="flex-1 border border-[#cbd7d1] rounded-xl px-3 py-2 text-xs focus:outline-teal-500 font-medium"
                  required
                />
                <button
                  type="submit"
                  className="bg-teal-600 hover:bg-[#f3bd2f] text-[#173f3a] hover:bg-[#ffd35a] font-bold px-3.5 sm:px-4 py-2 rounded-xl text-xs transition flex items-center gap-1 shadow-sm"
                >
                  <span>Send</span> <Send className="w-3 h-3" />
                </button>
              </form>
            </div>
          </div>
        )}

        {/* Receipt Modal */}
        {isReceiptModalOpen && (
          <div className="fixed inset-0 bg-black/50 backdrop-blur-xs flex items-center justify-center z-50 p-3 sm:p-4">
            <div className="bg-white rounded-2xl max-w-md w-full p-4 sm:p-6 border border-[#d7dfda] shadow-xl space-y-4">
              <div className="flex justify-between items-center">
                <h3 className="text-sm sm:text-base font-bold text-gray-900">Booking Receipt</h3>
                <button
                  onClick={() => setIsReceiptModalOpen(false)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="text-xs space-y-2 text-gray-600">
                <p>
                  <strong>Status:</strong> Confirmed & Paid
                </p>
                <p>
                  <strong>Platform:</strong> StayGuwahati Unified Core
                </p>
                <p className="text-[#28655c] font-bold">Thank you for booking with StayGuwahati!</p>
              </div>
              <button
                onClick={() => setIsReceiptModalOpen(false)}
                className="w-full bg-[#f3bd2f] text-[#173f3a] hover:bg-[#ffd35a] font-bold py-2.5 rounded-xl text-xs"
              >
                Close
              </button>
            </div>
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="text-center py-4 px-3 text-xs text-gray-400 border-t border-[#d7dfda] bg-white mt-12">
        &copy; 2026 StayGuwahati Platform Unified Core Engine. All rights reserved.
      </footer>
    </div>
  );
}