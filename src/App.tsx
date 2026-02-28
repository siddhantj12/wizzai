import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { User, CheckCircle, Ticket, Backpack, Check, Coffee, ArrowsLeftRight, Armchair, Wallet, CaretDown } from '@phosphor-icons/react';

// --- DATA --- //
const THRESHOLD = 45;

const DESTINATIONS = [
  { id: 'bud', name: 'Budapest (BUD)', country: 'Hungary', image: 'https://images.unsplash.com/photo-1549877452-9c387954fbc2?q=80&w=1000&auto=format&fit=crop', price: 55 },
  { id: 'bcn', name: 'Barcelona (BCN)', country: 'Spain', image: 'https://images.unsplash.com/photo-1583422409516-2895a77efded?q=80&w=1000&auto=format&fit=crop', price: 68 },
  { id: 'rome', name: 'Rome (FCO)', country: 'Italy', image: 'https://images.unsplash.com/photo-1552832230-c0197dd311b5?q=80&w=1000&auto=format&fit=crop', price: 42 },
  { id: 'dxb', name: 'Dubai (DXB)', country: 'UAE', image: 'https://images.unsplash.com/photo-1512453979798-5ea266f8880c?q=80&w=1000&auto=format&fit=crop', price: 110 }
];

const CURATED_PACKS = [
  { id: 'pack-smart', name: 'Smart Pro', price: 46, features: ['Wizz Priority', '10kg Trolley', 'Choice Seat', 'Wizz Flex'], popular: true, bg: 'https://images.unsplash.com/photo-1436491865332-7a61a109cc05?q=80&w=800&auto=format&fit=crop' },
  { id: 'pack-biz', name: 'Business Light', price: 49, features: ['Front Row Seat', 'Fast Track', 'Wizz Café Meal'], popular: false, bg: 'https://images.unsplash.com/photo-1560250097-0b93528c311a?q=80&w=800&auto=format&fit=crop' }
];

const MYOB_ITEMS = [
  { id: 'bag_20', name: '20kg Bag', price: 28, icon: <Backpack weight="light" size={28} />, nudge: '+62% to Free Flight' },
  { id: 'bag_10', name: '10kg Trolley', price: 18, icon: <Wallet weight="light" size={28} />, nudge: '+40% to Free Flight' },
  { id: 'seat_reg', name: 'Seat Selection', price: 12, icon: <User weight="light" size={28} />, nudge: '+26% to Free Flight' },
  { id: 'seat_front', name: 'Front Row Seat', price: 20, icon: <User weight="light" size={28} />, nudge: '+44% to Free Flight' },
  { id: 'cafe', name: 'Wizz Café Combo', price: 9, icon: <Coffee weight="light" size={28} />, nudge: '+20% to Free Flight' },
  { id: 'boarding', name: 'Priority Boarding', price: 15, icon: <Ticket weight="light" size={28} />, nudge: '+33% to Free Flight' },
  { id: 'lounge', name: 'Airport Lounge', price: 22, icon: <Armchair weight="light" size={28} />, nudge: '+48% to Free Flight' },
  { id: 'flex', name: 'Wizz Flex', price: 14, icon: <ArrowsLeftRight weight="light" size={28} />, nudge: '+31% to Free Flight' }
];

const WizzLogo = ({ onClick }: { onClick?: () => void }) => (
  <img src="/wizzlogo.png" alt="Wizz Air" onClick={onClick} style={{ height: '32px', display: 'block', cursor: onClick ? 'pointer' : 'default' }} />
);

function App() {
  const [step, setStep] = useState(1);
  const [ancillaryTotal, setAncillaryTotal] = useState(0);
  const [selectedItems, setSelectedItems] = useState<string[]>([]);
  const [selectedPack, setSelectedPack] = useState<string | null>(null);
  const [shake, setShake] = useState(false);
  const [showToast, setShowToast] = useState(false);

  const [selectedDestId, setSelectedDestId] = useState(DESTINATIONS[0].id);
  const [isDestMenuOpen, setIsDestMenuOpen] = useState(false);

  const destination = DESTINATIONS.find(d => d.id === selectedDestId) || DESTINATIONS[0];
  const baseFare = destination.price;

  const remaining = Math.max(0, THRESHOLD - ancillaryTotal);
  const isFree = ancillaryTotal >= THRESHOLD;
  const progressPercent = Math.min(100, (ancillaryTotal / THRESHOLD) * 100);

  // Trigger celebration shake when threshold is hit
  useEffect(() => {
    if (isFree && step === 2) {
      setShake(true);
      setTimeout(() => setShake(false), 500);
    }
  }, [isFree, step]);

  // Toast Nudge logic
  useEffect(() => {
    if (remaining > 0 && remaining <= 15 && step === 2) {
      setShowToast(true);
      const timer = setTimeout(() => setShowToast(false), 5000);
      return () => clearTimeout(timer);
    } else {
      setShowToast(false);
    }
  }, [remaining, step]);

  const toggleItem = (id: string, price: number) => {
    if (selectedPack) {
      setSelectedPack(null);
      setAncillaryTotal(price);
      setSelectedItems([id]);
      return;
    }

    if (selectedItems.includes(id)) {
      setSelectedItems(selectedItems.filter(i => i !== id));
      setAncillaryTotal(prev => prev - price);
    } else {
      setSelectedItems([...selectedItems, id]);
      setAncillaryTotal(prev => prev + price);
    }
  };

  const selectPack = (id: string, price: number) => {
    setSelectedPack(id);
    setSelectedItems([]);
    setAncillaryTotal(price);
  };

  const currentFare = isFree ? 0 : baseFare;
  const grandTotal = currentFare + ancillaryTotal;

  return (
    <div className={`app-container ${shake ? 'celebration-shake' : ''}`}>
      <div className="app-bg-overlay" style={{ backgroundImage: `url(${destination.image})` }}></div>

      {/* Sticky Header */}
      <header className="sticky-header">
        <div className="progress-header-container" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <WizzLogo onClick={() => setStep(1)} />
          <motion.div whileHover={{ scale: 1.1 }} style={{ cursor: 'pointer' }}>
            <User size={28} color="#fff" />
          </motion.div>
        </div>

        {step === 2 && (
          <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="progress-header-container" style={{ marginTop: '16px' }}>
            <p style={{ textAlign: 'center', fontWeight: 700, fontSize: '12px', letterSpacing: '0.5px', textTransform: 'uppercase', color: isFree ? '#2DFF71' : 'rgba(255,255,255,0.7)' }}>
              {isFree ? '🎉 Ticket Cost Eliminated!' : `Add €${remaining.toFixed(2)} more to unlock your FREE SEAT`}
            </p>
            <div className="progress-track">
              <div className={`progress-fill ${isFree ? 'pulsing' : ''}`} style={{ width: `${progressPercent}%` }} />
            </div>
          </motion.div>
        )}
      </header>

      {/* Main Content Area */}
      <main style={{ padding: '24px', maxWidth: '600px', margin: '0 auto', width: '100%', flex: 1, position: 'relative', zIndex: 10 }}>
        <AnimatePresence mode="wait">
          {step === 1 && (
            <motion.div key="step1" initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} transition={{ duration: 0.3 }}>

              <div key={destination.id} className="destination-hero" style={{ backgroundImage: `url(${destination.image})` }}></div>

              <div className="liquid-glass search-card" style={{ marginBottom: '40px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '20px', borderBottom: '1px solid rgba(255,255,255,0.1)', paddingBottom: '20px' }}>
                  <div style={{ flex: 1 }}>
                    <p style={{ color: 'rgba(255,255,255,0.5)', fontSize: '12px', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: '4px' }}>Origin</p>
                    <h2 style={{ fontSize: '20px' }}>London (LTN)</h2>
                  </div>

                  <div style={{ flex: 1, position: 'relative', textAlign: 'right' }}>
                    <p style={{ color: 'rgba(255,255,255,0.5)', fontSize: '12px', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: '4px' }}>Destination</p>
                    <div
                      onClick={() => setIsDestMenuOpen(!isDestMenuOpen)}
                      style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', cursor: 'pointer', background: 'rgba(255,255,255,0.05)', padding: '6px 12px', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.1)' }}
                    >
                      <h2 style={{ fontSize: '20px', margin: 0 }}>{destination.name}</h2>
                      <CaretDown size={16} />
                    </div>

                    <AnimatePresence>
                      {isDestMenuOpen && (
                        <motion.div
                          initial={{ opacity: 0, y: -10 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -10 }}
                          style={{ position: 'absolute', top: '100%', right: 0, marginTop: '8px', background: 'var(--wizz-purple)', border: '1px solid rgba(255,255,255,0.15)', borderRadius: '12px', boxShadow: '0 10px 30px rgba(0,0,0,0.5)', zIndex: 100, overflow: 'hidden', width: '220px', textAlign: 'left' }}
                        >
                          {DESTINATIONS.map(d => (
                            <div
                              key={d.id}
                              style={{ padding: '12px 16px', cursor: 'pointer', borderBottom: '1px solid rgba(255,255,255,0.05)', background: d.id === selectedDestId ? 'rgba(198,0,126,0.2)' : 'transparent' }}
                              onClick={() => { setSelectedDestId(d.id); setIsDestMenuOpen(false); }}
                            >
                              <p style={{ fontSize: '14px', fontWeight: 600, color: '#fff', margin: 0 }}>{d.name}</p>
                              <p style={{ fontSize: '12px', color: 'rgba(255,255,255,0.5)', margin: 0 }}>{d.country}</p>
                            </div>
                          ))}
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                </div>

                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                  <div>
                    <p style={{ color: 'rgba(255,255,255,0.5)', fontSize: '12px', textTransform: 'uppercase', letterSpacing: '1px' }}>Dates</p>
                    <p style={{ fontSize: '16px', fontWeight: 600 }}>Oct 12 - Oct 15</p>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <p style={{ color: 'rgba(255,255,255,0.5)', fontSize: '12px', textTransform: 'uppercase', letterSpacing: '1px' }}>Passengers</p>
                    <p style={{ fontSize: '16px', fontWeight: 600 }}>1 Adult</p>
                  </div>
                </div>
              </div>

              <h2 style={{ fontSize: '16px', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: '16px', color: 'rgba(255,255,255,0.7)' }}>Select Outbound</h2>

              <div className="liquid-glass interactive" style={{ borderColor: 'var(--wizz-pink)', background: 'linear-gradient(135deg, rgba(198,0,126,0.15), rgba(0,0,0,0))', cursor: 'pointer', marginBottom: '16px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div>
                    <h2 style={{ fontSize: '20px', marginBottom: '4px' }}>08:30 - 12:00</h2>
                    <p style={{ color: 'rgba(255,255,255,0.6)', fontSize: '13px' }}>W6 2202 • Non-stop • 2h 30m</p>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <p style={{ fontSize: '11px', textTransform: 'uppercase', color: 'rgba(255,255,255,0.5)', marginBottom: '4px', letterSpacing: '0.5px' }}>Base Fare</p>
                    <h2 style={{ color: 'var(--wizz-pink)', fontSize: '24px' }}>€{baseFare.toFixed(2)}</h2>
                  </div>
                </div>
              </div>

              <div style={{ marginTop: '40px' }}>
                <button className="btn-wizz-pink" onClick={() => setStep(2)}>Continue to Bundle Builder</button>
              </div>
            </motion.div>
          )}

          {step === 2 && (
            <motion.div key="step2" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} transition={{ duration: 0.3 }}>
              <div style={{ marginBottom: '32px' }}>
                <div style={{ display: 'flex', alignItems: 'center', marginBottom: '16px', cursor: 'pointer' }} onClick={() => setStep(1)}>
                  <ArrowsLeftRight size={16} color="rgba(255,255,255,0.5)" style={{ marginRight: '8px' }} />
                  <span style={{ fontSize: '12px', color: 'rgba(255,255,255,0.5)', textTransform: 'uppercase', letterSpacing: '1px' }}>Back to Search</span>
                </div>
                <h1 style={{ marginBottom: '12px' }}>Choose Your Extras</h1>
                <p style={{ color: 'rgba(255,255,255,0.7)', fontSize: '16px' }}>Select a bundle or build your own. Add €45 in extras and your base fare drops to €0.00!</p>
              </div>

              {/* Curated Packs */}
              <h2 style={{ fontSize: '15px', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: '16px', color: 'rgba(255,255,255,0.7)' }}>Curated Bundles</h2>
              <div className="hide-scrollbar" style={{ display: 'flex', gap: '16px', overflowX: 'auto', paddingBottom: '24px', scrollSnapType: 'x mandatory' }}>
                {CURATED_PACKS.map(pack => (
                  <div key={pack.id} className={`liquid-glass interactive bundle-pack ${selectedPack === pack.id ? 'selected' : ''}`} onClick={() => selectPack(pack.id, pack.price)} style={{ backgroundImage: `url(${pack.bg})`, scrollSnapAlign: 'start' }}>
                    {pack.popular && <span className="badge-yellow">Most Popular</span>}
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                      <h2 style={{ fontSize: '22px' }}>{pack.name}</h2>
                      {selectedPack === pack.id && <CheckCircle size={28} color="#2DFF71" weight="fill" />}
                    </div>
                    <h1 style={{ marginTop: '8px', fontSize: '32px' }}>€{pack.price}</h1>
                    <ul>
                      {pack.features.map(f => (
                        <li key={f}>
                          <Check size={16} color="var(--wizz-pink)" weight="bold" /> {f}
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>

              {/* MYOB Grid */}
              <div style={{ marginTop: '16px' }}>
                <h2 style={{ fontSize: '15px', textTransform: 'uppercase', letterSpacing: '1px', color: 'rgba(255,255,255,0.7)' }}>Make Your Own Bundle</h2>
                <div className="myob-grid">
                  {MYOB_ITEMS.map(item => {
                    const isSelected = selectedItems.includes(item.id);
                    return (
                      <div key={item.id} className={`liquid-glass interactive myob-tile ${isSelected ? 'selected' : ''}`} onClick={() => toggleItem(item.id, item.price)}>
                        {isSelected && <div style={{ position: 'absolute', top: 12, right: 12 }}>
                          <CheckCircle size={24} color="var(--wizz-pink)" weight="fill" />
                        </div>}
                        <div style={{ color: isSelected ? 'var(--wizz-pink)' : '#fff', marginBottom: '16px', filter: 'drop-shadow(0 2px 4px rgba(0,0,0,0.5))' }}>
                          {item.icon}
                        </div>
                        <p style={{ fontWeight: 700, fontSize: '14px', marginBottom: '4px', lineHeight: 1.2 }}>{item.name}</p>
                        <p style={{ color: 'rgba(255,255,255,0.6)', fontSize: '15px', marginBottom: '8px' }}>€{item.price}</p>
                        <span className="value-indicator">{item.nudge}</span>
                      </div>
                    );
                  })}
                </div>
              </div>
            </motion.div>
          )}

          {step === 3 && (
            <motion.div key="step3" initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.4 }}>
              <div style={{ textAlign: 'center', marginTop: '60px' }}>
                <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: 'spring', bounce: 0.5 }} style={{ display: 'inline-flex', background: 'radial-gradient(circle, rgba(45,255,113,0.3) 0%, rgba(45,255,113,0) 70%)', padding: '32px', borderRadius: '50%', marginBottom: '16px' }}>
                  <CheckCircle size={80} color="#2DFF71" weight="fill" style={{ filter: 'drop-shadow(0 0 20px rgba(45,255,113,0.5))' }} />
                </motion.div>
                <h1 style={{ fontSize: '40px', marginBottom: '16px' }}>Booking Confirmed!</h1>
                <p style={{ color: 'rgba(255,255,255,0.7)', fontSize: '16px', maxWidth: '300px', margin: '0 auto', marginBottom: '40px' }}>
                  Your flight and extras are locked in. A confirmation email has been sent.
                </p>

                <div className="liquid-glass" style={{ textAlign: 'left', borderColor: isFree ? '#2DFF71' : 'rgba(255,255,255,0.2)', background: 'rgba(255,255,255,0.05)' }}>
                  <h2 style={{ fontSize: '16px', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: '24px', color: 'rgba(255,255,255,0.6)' }}>Order Summary</h2>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '16px' }}>
                    <p style={{ fontSize: '16px' }}>London to {destination.name.split(' (')[0]}</p>
                    <p className={isFree ? 'free-price-trigger' : ''} style={{ fontWeight: 800, fontSize: '16px' }}>€{currentFare.toFixed(2)}</p>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '24px', borderBottom: '1px solid rgba(255,255,255,0.1)', paddingBottom: '24px' }}>
                    <p style={{ fontSize: '16px' }}>Ancillary Add-ons</p>
                    <p style={{ fontWeight: 800, fontSize: '16px' }}>€{ancillaryTotal.toFixed(2)}</p>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <p style={{ fontSize: '18px', fontWeight: 800 }}>Total Paid</p>
                    <h2 style={{ color: 'var(--wizz-pink)', fontSize: '32px' }}>€{grandTotal.toFixed(2)}</h2>
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Footer sticky total */}
      {step === 2 && (
        <motion.div initial={{ y: 150 }} animate={{ y: 0 }} transition={{ type: 'spring', damping: 20 }} className="checkout-footer">
          <div className="footer-content">
            <div className="footer-row">
              <span>Flight Ticket</span>
              <span>{isFree ? <><span className="price-strikethrough">€{baseFare.toFixed(2)}</span> <span className="free-price-trigger">€0.00</span></> : `€${baseFare.toFixed(2)}`}</span>
            </div>
            <div className="footer-row">
              <span>Extras & Bundles</span>
              <span>€{ancillaryTotal.toFixed(2)}</span>
            </div>
            <div className="footer-total">
              <span style={{ fontSize: '18px' }}>Total Due</span>
              <div style={{ display: 'flex', alignItems: 'center' }}>
                <span className="price-pink" style={{ fontSize: '32px', marginLeft: '12px' }}>€{grandTotal.toFixed(2)}</span>
              </div>
            </div>
            {isFree && (
              <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} style={{ background: 'linear-gradient(90deg, rgba(45,255,113,0.1), rgba(45,255,113,0.2))', border: '1px solid rgba(45,255,113,0.3)', padding: '12px', borderRadius: '8px', textAlign: 'center', marginBottom: '20px', color: '#2DFF71', fontWeight: 700, fontSize: '13px', letterSpacing: '0.5px' }}>
                <Ticket size={16} weight="fill" style={{ marginRight: '8px', verticalAlign: 'text-bottom' }} />
                FREE TICKET UNLOCKED! YOU SAVED €{baseFare.toFixed(2)}
              </motion.div>
            )}
            <button className="btn-wizz-pink" onClick={() => setStep(3)}>
              Continue to Payment
            </button>
          </div>
        </motion.div>
      )}

      {/* Nudge Toast popup */}
      <AnimatePresence>
        {showToast && (
          <motion.div initial={{ opacity: 0, y: 50, x: '-50%' }} animate={{ opacity: 1, y: 0, x: '-50%' }} exit={{ opacity: 0, y: 50, x: '-50%' }} className="toast-nudge">
            <span style={{ display: 'block', fontSize: '11px', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '1px', color: 'rgba(255,255,255,0.6)', marginBottom: '8px' }}>⚡ Almost there</span>
            You're only <strong>€{remaining.toFixed(2)}</strong> away from a FREE ticket!<br /><span style={{ color: 'rgba(255,255,255,0.8)', fontSize: '12px' }}>Add items to save €{baseFare.toFixed(2)} on your base fare.</span>
          </motion.div>
        )}
      </AnimatePresence>

    </div>
  );
}

export default App;
