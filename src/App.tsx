/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, Suspense, lazy } from 'react';
import { Currency, ServiceCategory, TourItem, FlatItem, TransportItem } from './types';
import { Navbar } from './components/Navbar';
import { IntroSplash } from './components/IntroSplash';
import { HeroSection } from './components/HeroSection';
import { FloatingConciergeWidget } from './components/FloatingConciergeWidget';
import { CookieBanner } from './components/CookieBanner';
import { JumpUpButton } from './components/JumpUpButton';
import { TOURS_DATA, FLATS_DATA, TRANSPORT_DATA } from './data/luxorData';
import { I18nProvider } from './i18n/I18nContext';
import type { PolicyType } from './components/PolicyModal';

// SPEED: below-fold sections + all modals are code-split with React.lazy so the
// first paint only downloads Navbar + Hero. Each lazy chunk loads on demand.
const ToursSection = lazy(() => import('./components/ToursSection').then((m) => ({ default: m.ToursSection })));
const FlatsSection = lazy(() => import('./components/FlatsSection').then((m) => ({ default: m.FlatsSection })));
const TransportSection = lazy(() => import('./components/TransportSection').then((m) => ({ default: m.TransportSection })));
const InteractiveNileBanks = lazy(() => import('./components/InteractiveNileBanks').then((m) => ({ default: m.InteractiveNileBanks })));
const HistoricalTimeline = lazy(() => import('./components/HistoricalTimeline').then((m) => ({ default: m.HistoricalTimeline })));
const VirtualBalloonExperience = lazy(() => import('./components/VirtualBalloonExperience').then((m) => ({ default: m.VirtualBalloonExperience })));
const CustomConciergePlanner = lazy(() => import('./components/CustomConciergePlanner').then((m) => ({ default: m.CustomConciergePlanner })));
const TestimonialsAndFaq = lazy(() => import('./components/TestimonialsAndFaq').then((m) => ({ default: m.TestimonialsAndFaq })));
const PlanJourneyBox = lazy(() => import('./components/PlanJourneyBox').then((m) => ({ default: m.PlanJourneyBox })));
const Footer = lazy(() => import('./components/Footer').then((m) => ({ default: m.Footer })));
const BookingModal = lazy(() => import('./components/BookingModal').then((m) => ({ default: m.BookingModal })));
const NefertariConcierge = lazy(() => import('./components/NefertariConcierge').then((m) => ({ default: m.NefertariConcierge })));
const AdminDashboard = lazy(() => import('./components/AdminDashboard').then((m) => ({ default: m.AdminDashboard })));
const MyBookingsModal = lazy(() => import('./components/MyBookingsModal').then((m) => ({ default: m.MyBookingsModal })));
const PolicyModal = lazy(() => import('./components/PolicyModal').then((m) => ({ default: m.PolicyModal })));
const VoiceSearchModal = lazy(() => import('./components/VoiceSearchModal').then((m) => ({ default: m.VoiceSearchModal })));
const LightboxGalleryModal = lazy(() => import('./components/LightboxGalleryModal').then((m) => ({ default: m.LightboxGalleryModal })));
const LuxorPointsModal = lazy(() => import('./components/LuxorPointsModal').then((m) => ({ default: m.LuxorPointsModal })));

// Placeholder shown while a below-fold section chunk loads.
function SectionFallback() {
  return <div className="min-h-[50vh] animate-pulse bg-[#0D1826]" aria-hidden="true" />;
}

function LuxorVipContent() {
  const [currency, setCurrency] = useState<Currency>('EUR');
  const [isBookingOpen, setIsBookingOpen] = useState<boolean>(false);
  const [bookingCategory, setBookingCategory] = useState<ServiceCategory>('tours');
  const [selectedItem, setSelectedItem] = useState<TourItem | FlatItem | TransportItem | null>(null);
  const [customSummary, setCustomSummary] = useState<string | undefined>(undefined);
  const [customPriceUSD, setCustomPriceUSD] = useState<number | undefined>(undefined);

  // Modals state
  const [isNefertariOpen, setIsNefertariOpen] = useState<boolean>(false);
  const [isAdminOpen, setIsAdminOpen] = useState<boolean>(false);
  const [isMyBookingsOpen, setIsMyBookingsOpen] = useState<boolean>(false);
  const [isVoiceSearchOpen, setIsVoiceSearchOpen] = useState<boolean>(false);
  const [isLoyaltyOpen, setIsLoyaltyOpen] = useState<boolean>(false);
  const [flatsBankFilter, setFlatsBankFilter] = useState<'all' | 'west' | 'east'>('all');
  const [activePolicy, setActivePolicy] = useState<PolicyType | null>(null);
  const [activeGalleryItem, setActiveGalleryItem] = useState<{
    item: TourItem | FlatItem | TransportItem;
    category: ServiceCategory;
  } | null>(null);


  // Scroll-triggered fade-up + stagger for below-hero sections and cards.
  // Respects reduced motion; lazy sections are picked up via MutationObserver.
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => {
        if (e.isIntersecting) { e.target.classList.add('is-visible'); io.unobserve(e.target); }
      }),
      { threshold: 0, rootMargin: '240px 0px 240px 0px' },
    );
    const tag = () => {
      document.querySelectorAll<HTMLElement>('main section:not(:first-of-type), .luxor-card-hover')
        .forEach((el, i) => {
          if (el.dataset.reveal) return;
          el.dataset.reveal = '1';
          el.classList.add('reveal');
          if (el.classList.contains('luxor-card-hover'))
            el.style.setProperty('--reveal-delay', `${(i % 4) * 90}ms`);
          io.observe(el);
          window.setTimeout(() => el.classList.add('is-visible'), 1600);
        });
    };
    tag();
    const mo = new MutationObserver(tag);
    const main = document.querySelector('main');
    if (main) mo.observe(main, { childList: true, subtree: true });
    return () => { io.disconnect(); mo.disconnect(); };
  }, []);

  const handleOpenGallery = (item: TourItem | FlatItem | TransportItem, category: ServiceCategory) => {
    setActiveGalleryItem({ item, category });
  };

  const handleBookFromGallery = (item: TourItem | FlatItem | TransportItem, category: ServiceCategory) => {
    if (category === 'tours') {
      handleBookTour(item as TourItem);
    } else if (category === 'flats') {
      handleBookFlat(item as FlatItem);
    } else {
      handleBookTransport(item as TransportItem);
    }
  };

  const handleOpenGeneralBooking = () => {
    setBookingCategory('tours');
    setSelectedItem(null);
    setCustomSummary(undefined);
    setCustomPriceUSD(undefined);
    setIsBookingOpen(true);
  };

  const handleBookTour = (tour: TourItem) => {
    setBookingCategory('tours');
    setSelectedItem(tour);
    setCustomSummary(undefined);
    setCustomPriceUSD(undefined);
    setIsBookingOpen(true);
  };

  const handleBookFlat = (flat: FlatItem) => {
    setBookingCategory('flats');
    setSelectedItem(flat);
    setCustomSummary(undefined);
    setCustomPriceUSD(undefined);
    setIsBookingOpen(true);
  };

  const handleBookTransport = (transport: TransportItem) => {
    setBookingCategory('transport');
    setSelectedItem(transport);
    setCustomSummary(undefined);
    setCustomPriceUSD(undefined);
    setIsBookingOpen(true);
  };

  const handleQuickBook = (category: ServiceCategory) => {
    setBookingCategory(category);
    setSelectedItem(null);
    setCustomSummary(undefined);
    setCustomPriceUSD(undefined);
    setIsBookingOpen(true);
  };

  const handleBookBalloonDirect = () => {
    const balloonTour = TOURS_DATA.find((t) => t.category === 'balloon') || TOURS_DATA[0];
    handleBookTour(balloonTour);
  };

  const handleCustomPlanBooking = (summary: string, estimatedPriceUSD: number) => {
    setBookingCategory('tours');
    setSelectedItem(null);
    setCustomSummary(summary);
    setCustomPriceUSD(estimatedPriceUSD);
    setIsBookingOpen(true);
  };

  const handleNefertariTriggerBooking = (category: ServiceCategory, itemId?: string) => {
    setBookingCategory(category);
    if (itemId) {
      if (category === 'tours') {
        const item = TOURS_DATA.find((t) => t.id === itemId);
        if (item) setSelectedItem(item);
      } else if (category === 'flats') {
        const item = FLATS_DATA.find((f) => f.id === itemId);
        if (item) setSelectedItem(item);
      } else {
        const item = TRANSPORT_DATA.find((tr) => tr.id === itemId);
        if (item) setSelectedItem(item);
      }
    }
    setIsBookingOpen(true);
  };

  const handleSelectTimelineLandmark = (landmarkName: string) => {
    const matchingTour = TOURS_DATA.find(
      (t) =>
        t.title.toLowerCase().includes(landmarkName.toLowerCase()) ||
        t.highlights.some((h) => h.toLowerCase().includes(landmarkName.toLowerCase()))
    );
    if (matchingTour) {
      handleBookTour(matchingTour);
    } else {
      setBookingCategory('tours');
      setSelectedItem(null);
      setCustomSummary(`Private Egyptologist Expedition: ${landmarkName}`);
      setIsBookingOpen(true);
    }
  };

  const handleScrollToPlanner = () => {
    const el = document.getElementById('plan-journey');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <><IntroSplash /><div className="min-h-screen bg-[#101D2B] text-stone-100 selection:bg-[#D6AD60] selection:text-stone-950 font-sans antialiased">
      {/* Top Navigation with 8-language switcher, currency, audio, and booking links */}
      <Navbar
        currentCurrency={currency}
        onCurrencyChange={setCurrency}
        onOpenBookingModal={handleOpenGeneralBooking}
        onOpenMyBookings={() => setIsMyBookingsOpen(true)}
        onOpenAdmin={() => setIsAdminOpen(true)}
        onOpenNefertari={() => setIsNefertariOpen(true)}
        onOpenVoiceSearch={() => setIsVoiceSearchOpen(true)}
        onOpenLoyalty={() => setIsLoyaltyOpen(true)}
      />

      {/* Main Content */}
      <main>
        {/* Cinematic Hero Section with Quick Search Panel & Floating Balloon Motion */}
        <HeroSection
          currentCurrency={currency}
          onQuickBook={handleQuickBook}
          onPlanJourney={handleScrollToPlanner}
          onOpenVoiceSearch={() => setIsVoiceSearchOpen(true)}
        />

        {/* Below-fold sections are code-split: they load after the hero paints. */}
        <Suspense fallback={<SectionFallback />}>
        {/* 01. Tours & Hot Air Balloon */}
        <ToursSection
          currentCurrency={currency}
          onBookTour={handleBookTour}
          onOpenGallery={handleOpenGallery}
        />

        </Suspense>
        <Suspense fallback={<SectionFallback />}>
        {/* 02. Flats & Nilefront Villas */}
        <FlatsSection
          currentCurrency={currency}
          onBookFlat={handleBookFlat}
          bankFilter={flatsBankFilter}
          onBankFilterChange={setFlatsBankFilter}
          onOpenGallery={handleOpenGallery}
        />

        </Suspense>
        <Suspense fallback={<SectionFallback />}>
        {/* 03. VIP Tourism Transport */}
        <TransportSection
          currentCurrency={currency}
          onBookTransport={handleBookTransport}
          onOpenGallery={handleOpenGallery}
        />

        </Suspense>
        <Suspense fallback={<SectionFallback />}>
        {/* 04. Interactive Nile Banks Guide (East vs West) */}
        <InteractiveNileBanks />

        </Suspense>
        <Suspense fallback={<SectionFallback />}>
        {/* 04.5. Interactive Historical Timeline Component */}
        <HistoricalTimeline
          onSelectLandmarkForBooking={handleSelectTimelineLandmark}
        />

        </Suspense>
        <Suspense fallback={<SectionFallback />}>
        {/* 05. 360° Sunrise Balloon Flight Simulator */}
        <VirtualBalloonExperience
          onBookBalloon={handleBookBalloonDirect}
        />

        </Suspense>
        <Suspense fallback={<SectionFallback />}>
        {/* 06. Custom Concierge Itinerary Planner */}
        <CustomConciergePlanner
          currentCurrency={currency}
          onOpenBookingModalWithCustom={handleCustomPlanBooking}
        />

        </Suspense>
        <Suspense fallback={<SectionFallback />}>
        {/* 07. Social Proof, Verified Reviews & FAQs */}
        <TestimonialsAndFaq />
        </Suspense>
      </main>

      <Suspense fallback={null}><PlanJourneyBox currentCurrency={currency} onQuickBook={handleQuickBook} onOpenVoiceSearch={() => setIsVoiceSearchOpen(true)} /></Suspense>
      {/* Footer with Legal Policies and Operational Access */}
      <Suspense fallback={null}>
      <Footer
        onOpenPolicy={(type) => setActivePolicy(type)}
        onOpenAdmin={() => setIsAdminOpen(true)}
      />
      </Suspense>

      {/* Floating 24/7 VIP Concierge Drawer (WhatsApp & Fast Booking) */}
      <FloatingConciergeWidget
        onOpenBooking={handleOpenGeneralBooking}
      />

      {/* Flagship Multilingual AI Concierge with Voice: "Nefertari" */}
      {isNefertariOpen && (<Suspense fallback={null}>
      <NefertariConcierge
        isOpen={isNefertariOpen}
        onClose={() => setIsNefertariOpen(false)}
        onTriggerBooking={handleNefertariTriggerBooking}
      />
      </Suspense>)}

      {/* Administrative Operations Dashboard */}
      {isAdminOpen && (<Suspense fallback={null}>
      <AdminDashboard
        isOpen={isAdminOpen}
        onClose={() => setIsAdminOpen(false)}
      />
      </Suspense>)}

      {/* Customer Booking Lookup: "My Bookings" */}
      {isMyBookingsOpen && (<Suspense fallback={null}>
      <MyBookingsModal
        isOpen={isMyBookingsOpen}
        onClose={() => setIsMyBookingsOpen(false)}
      />
      </Suspense>)}

      {/* Legal & Policy Modals */}
      {activePolicy && (<Suspense fallback={null}>
      <PolicyModal
        type={activePolicy}
        onClose={() => setActivePolicy(null)}
      />
      </Suspense>)}

      {/* International Cookie Consent Banner */}
      <CookieBanner />

      {/* Floating Jump Up Arrow & Top Scroll Progress Indicator */}
      <JumpUpButton />

      {/* Voice-Activated Search Command Feature (SpeechRecognition API) */}
      {isVoiceSearchOpen && (<Suspense fallback={null}>
      <VoiceSearchModal
        isOpen={isVoiceSearchOpen}
        onClose={() => setIsVoiceSearchOpen(false)}
        onBookTour={handleBookTour}
        onBookFlat={handleBookFlat}
        onBookTransport={handleBookTransport}
        onSetFlatsBankFilter={(filter) => {
          setFlatsBankFilter(filter);
          const el = document.getElementById('flats');
          if (el) el.scrollIntoView({ behavior: 'smooth' });
        }}
        onOpenNefertari={() => setIsNefertariOpen(true)}
        onOpenMyBookings={() => setIsMyBookingsOpen(true)}
        onOpenLoyalty={() => setIsLoyaltyOpen(true)}
      />
      </Suspense>)}

      {/* Luxor Points Royal Club Loyalty Modal */}
      {isLoyaltyOpen && (<Suspense fallback={null}>
      <LuxorPointsModal
        isOpen={isLoyaltyOpen}
        onClose={() => setIsLoyaltyOpen(false)}
        onOpenBooking={handleOpenGeneralBooking}
      />
      </Suspense>)}

      {/* Immersive Full-Screen Lightbox Image Gallery */}
      {activeGalleryItem && (<Suspense fallback={null}>
      <LightboxGalleryModal
        isOpen={!!activeGalleryItem}
        item={activeGalleryItem?.item || null}
        category={activeGalleryItem?.category || 'tours'}
        onClose={() => setActiveGalleryItem(null)}
        onBookItem={handleBookFromGallery}
      />
      </Suspense>)}

      {/* Interactive Online Booking Modal & Pass Generator */}
      {isBookingOpen && (<Suspense fallback={null}>
      <BookingModal
        isOpen={isBookingOpen}
        onClose={() => setIsBookingOpen(false)}
        currentCurrency={currency}
        initialCategory={bookingCategory}
        initialItem={selectedItem}
        customSummary={customSummary}
        customEstimatedPriceUSD={customPriceUSD}
      />
      </Suspense>)}
    </div></>
  );
}

export default function App() {
  return (
    <I18nProvider>
      <LuxorVipContent />
    </I18nProvider>
  );
}
