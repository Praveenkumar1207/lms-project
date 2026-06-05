import React, {useState, useEffect} from 'react';

/* ─────────────────────────────────────────────────────────────
   Utility helpers
───────────────────────────────────────────────────────────────*/
const formatCardNumber = (v) =>
  v.replace(/\D/g, '').slice(0, 16).replace(/(.{4})/g, '$1 ').trim();

const formatExpiry = (v) => {
  const digits = v.replace(/\D/g, '').slice(0, 4);
  if (digits.length >= 3) return `${digits.slice(0, 2)}/${digits.slice(2)}`;
  return digits;
};

const detectNetwork = (num) => {
  const n = num.replace(/\s/g, '');
  if (/^4/.test(n)) return 'VISA';
  if (/^5[1-5]/.test(n) || /^2[2-7]/.test(n)) return 'MC';
  if (/^3[47]/.test(n)) return 'AMEX';
  if (/^6/.test(n)) return 'Rupay';
  return null;
};

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

/* ─────────────────────────────────────────────────────────────
   Sub-components
───────────────────────────────────────────────────────────────*/
function InputField({label, id, error, children, className = ''}) {
  return (
    <div className={`flex flex-col gap-1.5 ${className}`}>
      <label htmlFor={id} className='text-xs font-semibold text-slate-700'>
        {label}
      </label>
      {children}
      {error && <p className='text-[11px] text-red-500 font-medium'>{error}</p>}
    </div>
  );
}

function ProcessingScreen() {
  return (
    <div
      className='absolute inset-0 z-50 flex flex-col items-center justify-center bg-white/95
      backdrop-blur-sm rounded-xl animate-[modalIn_0.2s_ease-out]'
    >
      <div className='relative w-24 h-24 flex items-center justify-center animate-pulse'>
        <svg viewBox="0 0 24 24" fill="#105bce" className="w-16 h-16">
          <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
        </svg>
      </div>
      <div className='mt-8 flex items-center gap-1.5 opacity-80'>
        <span className='text-xs font-bold text-slate-500 tracking-wide'>Secured By</span>
        <svg viewBox="0 0 100 25" className="h-3 w-auto fill-[#105bce]">
          <text x="0" y="18" fontFamily="Arial" fontWeight="900" fontSize="18" letterSpacing="-0.5">
            Razorpay
          </text>
        </svg>
      </div>
    </div>
  );
}

function SuccessScreen({onClose}) {
  return (
    <div
      className='absolute inset-0 z-50 flex flex-col items-center justify-center bg-white
      rounded-xl animate-[modalIn_0.2s_ease-out]'
    >
      <div
        className='w-20 h-20 rounded-full bg-green-500 flex items-center justify-center
        shadow-xl shadow-green-500/20'
      >
        <svg className='w-10 h-10 text-white' fill='none' viewBox='0 0 24 24' stroke='currentColor'>
          <path strokeLinecap='round' strokeLinejoin='round' strokeWidth={3} d='M5 13l4 4L19 7' />
        </svg>
      </div>
      <div className='text-center mt-6'>
        <p className='text-slate-800 font-bold text-2xl'>Payment Successful</p>
        <p className='text-slate-500 text-sm mt-2'>Your transaction has been processed securely.</p>
      </div>
      <button
        onClick={onClose}
        className='mt-8 px-10 py-3 rounded-lg text-sm font-bold text-white transition-opacity
        hover:opacity-90 shadow-md'
        style={{backgroundColor: '#105bce'}}
      >
        Continue
      </button>
    </div>
  );
}

/* ─────────────────────────────────────────────────────────────
   Main PaymentModal
───────────────────────────────────────────────────────────────*/
function PaymentModal({
  open,
  onClose,
  onSuccess,
  amount = 0,
  currency = 'INR',
  userName = '',
}) {
  const THEME = '#105bce';

  /* form state */
  const [method, setMethod] = useState('upi'); // 'upi' | 'card'
  const [cardNumber, setCardNumber] = useState('');
  const [expiry, setExpiry] = useState('');
  const [cvv, setCvv] = useState('');
  const [cardName, setCardName] = useState(userName);
  const [upiId, setUpiId] = useState('');
  const [errors, setErrors] = useState({});

  /* flow state */
  const [phase, setPhase] = useState('form'); // 'form' | 'processing' | 'success'

  const network = detectNetwork(cardNumber);

  /* reset on open */
  useEffect(() => {
    if (open) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setCardNumber('');
      setExpiry('');
      setCvv('');
      setCardName(userName);
      setUpiId('');
      setErrors({});
      setPhase('form');
      setMethod('upi');
    }
  }, [open, userName]);

  /* Escape key to close */
  useEffect(() => {
    const handler = (e) => {
      if (e.key === 'Escape' && open && phase === 'form') onClose();
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [open, phase, onClose]);

  if (!open) return null;

  /* ── Validation ── */
  const validate = () => {
    const errs = {};
    if (method === 'card') {
      const rawCard = cardNumber.replace(/\s/g, '');
      if (!cardName.trim()) errs.cardName = 'Required';
      if (rawCard.length < 16) errs.cardNumber = 'Invalid card number';
      const [mm, yy] = expiry.split('/');
      const nowYear = new Date().getFullYear() % 100;
      const nowMonth = new Date().getMonth() + 1;
      if (!mm || !yy || +mm < 1 || +mm > 12 ||
          +yy < nowYear || (+yy === nowYear && +mm < nowMonth)) {
        errs.expiry = 'Invalid expiry';
      }
      if (cvv.length < 3) errs.cvv = 'Invalid CVV';
    } else if (method === 'upi' && upiId) {
      if (!upiId.includes('@')) {
        errs.upiId = 'Invalid UPI ID';
      }
    }
    return errs;
  };

  /* ── Submit ── */
  const handleSubmit = async (e) => {
    if (e) e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length) {
      setErrors(errs); return;
    }
    setErrors({});
    setPhase('processing');
    await sleep(2200);
    setPhase('success');
    await sleep(800);
    onSuccess?.(`pay_demo_${Date.now()}`);
  };

  const formattedAmount = new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency,
    maximumFractionDigits: 2,
  }).format(amount);

  return (
    <div
      className='fixed inset-0 z-[9999] flex items-center justify-center p-4'
      style={{backgroundColor: 'rgba(0,0,0,0.65)'}}
    >
      <style>{`
        @keyframes modalIn {
          from { opacity: 0; transform: scale(0.96) translateY(12px); }
          to   { opacity: 1; transform: scale(1) translateY(0); }
        }
        @keyframes pop {
          0%  { transform: scale(0.5); opacity: 0; }
          70% { transform: scale(1.1); }
          100%{ transform: scale(1); opacity: 1; }
        }
        .payment-modal { animation: modalIn 0.3s cubic-bezier(0.22,1,0.36,1) forwards; }
        
        .rzp-input {
          color: #0f172a !important;
          background-color: #ffffff !important;
        }
        .rzp-input::placeholder {
          color: #94a3b8 !important;
        }
      `}</style>

      <div
        className='payment-modal relative w-full max-w-[850px] h-[550px] rounded-xl overflow-hidden
          shadow-2xl bg-white flex flex-row'
      >
        {phase === 'processing' && <ProcessingScreen />}
        {phase === 'success' && <SuccessScreen onClose={() => onClose()} />}

        {/* ── LEFT PANE (Blue Branding) ── */}
        <div className='w-[32%] flex flex-col p-6 relative overflow-hidden' style={{backgroundColor: THEME}}>
          <div className='absolute bottom-0 left-0 right-0 h-48 opacity-20 pointer-events-none'>
            <div
              className='absolute bottom-[-20%] left-[-10%] w-40 h-40 bg-white rounded-full
               mix-blend-overlay'
            />
            <div
              className='absolute bottom-[20%] right-[-10%] w-32 h-32 bg-white rounded-full
               mix-blend-overlay'
            />
          </div>

          <div className='relative z-10'>
            <div className='flex items-center gap-3 mb-8'>
              <div
                className='w-10 h-10 bg-white rounded shadow-sm flex items-center justify-center
                font-black text-xl'
                style={{color: THEME}}
              >
                E
              </div>
              <div className='flex flex-col'>
                <p className='text-white font-bold text-lg leading-none'>EduHub</p>
                <div className='flex items-center gap-1 mt-1'>
                  <svg className='w-3 h-3 text-green-400' fill='currentColor' viewBox='0 0 20 20'>
                    <path
                      fillRule='evenodd'
                      d='M2.166 4.999A11.954 11.954 0 0010 1.944 11.954 11.954 0 0017.834
                      5c.11.65.166 1.32.166 2.001 0 5.225-3.34 9.67-8 11.317C5.34 16.67 2
                      12.225 2 7c0-.682.057-1.35.166-2.001zm11.541 3.708a1 1 0 00-1.414-1.414L9
                      10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z'
                      clipRule='evenodd'
                    />
                  </svg>
                  <span className='text-white/90 text-[10px] font-medium'>
                    Razorpay Trusted Business
                  </span>
                </div>
              </div>
            </div>

            <div className='bg-white/10 rounded-lg p-4 mb-4 backdrop-blur-sm border border-white/10'>
              <p className='text-white/80 text-xs font-medium mb-1'>Price Summary</p>
              <p className='text-white font-bold text-2xl'>{formattedAmount}</p>
            </div>

            <div
              className='bg-white/10 rounded-lg px-4 py-3 backdrop-blur-sm border border-white/10
              flex items-center justify-between cursor-pointer hover:bg-white/20 transition'
            >
              <div className='flex items-center gap-2'>
                <svg className='w-4 h-4 text-red-400' fill='currentColor' viewBox='0 0 20 20'>
                  <path d='M10 2a8 8 0 100 16 8 8 0 000-16zM8.5 5.5a.5.5 0 01.5-.5h2a.5.5 0
                  01.5.5v1.5H12a.5.5 0 010 1h-.5v1h.5a.5.5 0 010 1h-.5v1.5a.5.5 0 01-.5.5h-2a.5.5 0
                  01-.5-.5v-1.5H8a.5.5 0 010-1h.5v-1H8a.5.5 0 010-1h.5V5.5z' />
                </svg>
                <span className='text-white text-xs font-medium'>Offers on UPI, Card</span>
              </div>
              <svg
                className='w-4 h-4 text-white/50' fill='none' viewBox='0 0 24 24'
                stroke='currentColor'
              >
                <path strokeLinecap='round' strokeLinejoin='round' strokeWidth={2} d='M9 5l7 7-7 7' />
              </svg>
            </div>
          </div>

          <div className='mt-auto flex items-center gap-1.5 opacity-80 z-10'>
            <span className='text-[10px] font-medium text-white tracking-wide'>Secured by</span>
            <svg viewBox="0 0 100 25" className="h-2.5 w-auto fill-white">
              <text x="0" y="18" fontFamily="Arial" fontWeight="900" fontSize="18" letterSpacing="-0.5">
                Razorpay
              </text>
            </svg>
          </div>
        </div>

        {/* ── MIDDLE PANE (Payment Options) ── */}
        <div className='w-[28%] bg-[#f4f8fb] border-r border-slate-200 flex flex-col relative'>
          <div className='px-5 py-4 border-b border-slate-200 flex items-center justify-between bg-white'>
            <p className='text-slate-800 font-bold text-sm'>Payment Options</p>
          </div>

          <div className='flex-1 overflow-y-auto py-2'>
            <button
              onClick={() => setMethod('upi')}
              className={`w-full text-left px-5 py-4 flex flex-col gap-1 transition-colors relative ${
                method === 'upi' ? 'bg-white shadow-[0_2px_8px_rgba(0,0,0,0.04)] z-10' : 'hover:bg-slate-100'
              }`}
            >
              {method === 'upi' && <div className='absolute left-0 top-0 bottom-0 w-1 bg-[#105bce]' />}
              <span className='font-bold text-slate-800 text-sm'>UPI</span>
              <span className='text-[10px] font-medium text-emerald-600 bg-emerald-50 px-1.5 py-0.5 rounded w-max'>
                Upto 1.5% savings...
              </span>
            </button>

            <button
              onClick={() => setMethod('card')}
              className={`w-full text-left px-5 py-4 flex flex-col gap-1 transition-colors relative ${
                method === 'card' ? 'bg-white shadow-[0_2px_8px_rgba(0,0,0,0.04)] z-10' : 'hover:bg-slate-100'
              }`}
            >
              {method === 'card' && <div className='absolute left-0 top-0 bottom-0 w-1 bg-[#105bce]' />}
              <span className='font-bold text-slate-800 text-sm'>Cards</span>
              <span className='text-[10px] font-medium text-emerald-600 bg-emerald-50 px-1.5 py-0.5 rounded w-max'>
                Upto 1.5% savings...
              </span>
            </button>

          </div>
        </div>

        {/* ── RIGHT PANE (Form Details) ── */}
        <div className='w-[40%] bg-white flex flex-col relative'>
          <button
            onClick={onClose}
            className='absolute top-3 right-3 text-slate-500 hover:text-slate-800 transition w-8 h-8
              flex items-center justify-center rounded-full bg-slate-100 hover:bg-slate-200 z-50 shadow-sm'
            title='Close'
          >
            <svg className='w-5 h-5' fill='none' stroke='currentColor' viewBox='0 0 24 24'>
              <path strokeLinecap='round' strokeLinejoin='round' strokeWidth={2} d='M6 18L18 6M6 6l12 12' />
            </svg>
          </button>

          {/* DEMO Watermark */}
          <div className='absolute bottom-3 right-4 z-50 pointer-events-none select-none'>
            <span className='text-[10px] font-bold text-slate-300 uppercase tracking-widest'>Demo Mode</span>
          </div>

          <div className='flex-1 overflow-y-auto p-6'>
            <form onSubmit={handleSubmit} className='flex flex-col h-full' noValidate>

              {method === 'upi' && (
                <div className='flex flex-col gap-6 animate-[modalIn_0.2s_ease-out]'>
                  <p className='text-slate-800 font-bold text-base mb-2'>Scan the QR using any UPI App</p>

                  <div
                    className='bg-white border border-slate-200 rounded-xl p-4 flex flex-col items-center
                    gap-4 shadow-sm'
                  >
                    <div className='w-32 h-32 bg-white flex flex-col justify-between'>
                      <div className='flex justify-between w-full h-[30%]'>
                        <div className='w-[30%] h-full bg-slate-800 rounded-sm' />
                        <div className='w-[30%] h-full bg-slate-800 rounded-sm' />
                      </div>
                      <div className='w-full h-[30%] bg-slate-800 rounded-sm' />
                      <div className='flex justify-between w-full h-[30%]'>
                        <div className='w-[30%] h-full bg-slate-800 rounded-sm' />
                        <div className='w-[30%] h-full bg-slate-800 rounded-sm' />
                      </div>
                    </div>
                  </div>

                  <div className='flex items-center gap-3 mt-2'>
                    <div className='flex-1 h-px bg-slate-200' />
                    <span className='text-slate-400 text-[11px] font-bold uppercase'>Or Pay Using UPI ID</span>
                    <div className='flex-1 h-px bg-slate-200' />
                  </div>

                  <InputField label='Enter UPI ID' id='pm-upi' error={errors.upiId}>
                    <input
                      id='pm-upi'
                      type='text'
                      value={upiId}
                      onChange={(e) => setUpiId(e.target.value.toLowerCase())}
                      placeholder='username@bank'
                      className='rzp-input w-full border border-slate-300 rounded-md px-3 py-2.5 text-sm
                        focus:outline-none focus:border-[#105bce] focus:ring-1 focus:ring-[#105bce]
                        transition shadow-sm'
                      style={{borderColor: errors.upiId ? '#ef4444' : ''}}
                    />
                  </InputField>

                  <div className='mt-4'>
                    <button
                      type='submit'
                      className='w-full py-3 rounded-md font-bold text-white text-sm transition-opacity
                      hover:opacity-90 shadow-md'
                      style={{backgroundColor: THEME}}
                    >
                      Pay Now
                    </button>
                  </div>
                </div>
              )}

              {method === 'card' && (
                <div className='flex flex-col gap-4 animate-[modalIn_0.2s_ease-out]'>
                  <p className='text-slate-800 font-bold text-base mb-2'>Add new card</p>

                  <InputField label='Card Number' id='pm-card' error={errors.cardNumber}>
                    <div className='relative'>
                      <input
                        id='pm-card'
                        type='text'
                        inputMode='numeric'
                        value={cardNumber}
                        onChange={(e) => setCardNumber(formatCardNumber(e.target.value))}
                        placeholder='0000 0000 0000 0000'
                        autoComplete='cc-number'
                        className='rzp-input w-full border border-slate-300 rounded-md px-3 py-2.5
                          text-sm focus:outline-none focus:border-[#105bce] focus:ring-1
                          focus:ring-[#105bce] transition font-mono shadow-sm'
                        style={{borderColor: errors.cardNumber ? '#ef4444' : ''}}
                      />
                      {network && (
                        <span
                          className='absolute right-3 top-1/2 -translate-y-1/2 text-[10px] font-bold
                          text-slate-500 uppercase bg-slate-100 px-1.5 py-0.5 rounded'
                        >
                          {network}
                        </span>
                      )}
                    </div>
                  </InputField>

                  <InputField label='Cardholder Name' id='pm-name' error={errors.cardName}>
                    <input
                      id='pm-name'
                      type='text'
                      value={cardName}
                      onChange={(e) => setCardName(e.target.value.toUpperCase())}
                      placeholder='Student Alpha'
                      autoComplete='cc-name'
                      className='rzp-input w-full border border-slate-300 rounded-md px-3 py-2.5
                        text-sm focus:outline-none focus:border-[#105bce] focus:ring-1
                        focus:ring-[#105bce] transition shadow-sm'
                      style={{borderColor: errors.cardName ? '#ef4444' : ''}}
                    />
                  </InputField>

                  <div className='grid grid-cols-2 gap-4'>
                    <InputField label='Expiry' id='pm-expiry' error={errors.expiry}>
                      <input
                        id='pm-expiry'
                        type='text'
                        inputMode='numeric'
                        value={expiry}
                        onChange={(e) => setExpiry(formatExpiry(e.target.value))}
                        placeholder='MM/YY'
                        autoComplete='cc-exp'
                        className='rzp-input w-full border border-slate-300 rounded-md px-3 py-2.5
                          text-sm focus:outline-none focus:border-[#105bce] focus:ring-1
                          focus:ring-[#105bce] transition font-mono shadow-sm'
                        style={{borderColor: errors.expiry ? '#ef4444' : ''}}
                      />
                    </InputField>
                    <InputField label='CVV' id='pm-cvv' error={errors.cvv}>
                      <input
                        id='pm-cvv'
                        type='password'
                        inputMode='numeric'
                        value={cvv}
                        onChange={(e) => setCvv(e.target.value.replace(/\D/g, '').slice(0, 4))}
                        placeholder='•••'
                        autoComplete='cc-csc'
                        className='rzp-input w-full border border-slate-300 rounded-md px-3 py-2.5
                          text-sm focus:outline-none focus:border-[#105bce] focus:ring-1
                          focus:ring-[#105bce] transition font-mono shadow-sm'
                        style={{borderColor: errors.cvv ? '#ef4444' : ''}}
                      />
                    </InputField>
                  </div>

                  <div className='mt-4'>
                    <button
                      type='submit'
                      className='w-full py-3 rounded-md font-bold text-white text-sm transition-opacity
                        hover:opacity-90 shadow-md'
                      style={{backgroundColor: THEME}}
                    >
                      Pay Now
                    </button>
                  </div>
                </div>
              )}
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}

export default PaymentModal;
