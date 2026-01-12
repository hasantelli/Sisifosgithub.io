/**
 * Login Page Component
 * 
 * Premium glassmorphism login interface for the e-book platform.
 * Users authenticate using their unique access code.
 * Features: Shimmer, Floating, Gradient Border, Particles, 3D Tilt, Glow, Typing, Aurora
 */

'use client';

import { useState, useEffect, FormEvent, useCallback, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuthStore } from '@/store/authStore';

// Typing effect hook
function useTypingEffect(text: string, speed: number = 100, delay: number = 500) {
  const [displayedText, setDisplayedText] = useState('');
  const [isComplete, setIsComplete] = useState(false);

  useEffect(() => {
    setDisplayedText('');
    setIsComplete(false);

    const startTimeout = setTimeout(() => {
      let index = 0;
      const interval = setInterval(() => {
        if (index < text.length) {
          setDisplayedText(text.slice(0, index + 1));
          index++;
        } else {
          setIsComplete(true);
          clearInterval(interval);
        }
      }, speed);

      return () => clearInterval(interval);
    }, delay);

    return () => clearTimeout(startTimeout);
  }, [text, speed, delay]);

  return { displayedText, isComplete };
}

// Twinkling Stars
function Stars({ count = 30 }: { count?: number }) {
  return (
    <div className="fixed inset-0 overflow-hidden pointer-events-none z-[1]">
      {Array.from({ length: count }).map((_, i) => (
        <div
          key={i}
          className="star"
          style={{
            left: `${Math.random() * 100}%`,
            top: `${Math.random() * 100}%`,
            animationDelay: `${Math.random() * 3}s`,
            animationDuration: `${2 + Math.random() * 3}s`,
            width: `${1 + Math.random() * 3}px`,
            height: `${1 + Math.random() * 3}px`,
          }}
        />
      ))}
    </div>
  );
}

// Floating Orbs
function FloatingOrbs() {
  return (
    <div className="fixed inset-0 overflow-hidden pointer-events-none z-[1]">
      {/* Gold orbs */}
      <div
        className="floating-orb floating-orb--gold"
        style={{
          width: '300px',
          height: '300px',
          left: '10%',
          top: '20%',
          animationDelay: '0s',
        }}
      />
      <div
        className="floating-orb floating-orb--gold"
        style={{
          width: '200px',
          height: '200px',
          right: '15%',
          bottom: '30%',
          animationDelay: '-4s',
        }}
      />
      {/* Blue orb */}
      <div
        className="floating-orb floating-orb--blue"
        style={{
          width: '250px',
          height: '250px',
          left: '60%',
          top: '10%',
          animationDelay: '-2s',
        }}
      />
      {/* Purple orb */}
      <div
        className="floating-orb floating-orb--purple"
        style={{
          width: '280px',
          height: '280px',
          left: '5%',
          bottom: '10%',
          animationDelay: '-6s',
        }}
      />
    </div>
  );
}

// Dust Motes
function DustMotes({ count = 20 }: { count?: number }) {
  return (
    <div className="fixed inset-0 overflow-hidden pointer-events-none z-[2]">
      {Array.from({ length: count }).map((_, i) => (
        <div
          key={i}
          className="dust-mote"
          style={{
            left: `${Math.random() * 100}%`,
            animationDelay: `${Math.random() * 15}s`,
            animationDuration: `${12 + Math.random() * 8}s`,
          }}
        />
      ))}
    </div>
  );
}

// Bokeh Effect
function Bokeh({ count = 8 }: { count?: number }) {
  return (
    <div className="fixed inset-0 overflow-hidden pointer-events-none z-[1]">
      {Array.from({ length: count }).map((_, i) => (
        <div
          key={i}
          className="bokeh"
          style={{
            left: `${Math.random() * 100}%`,
            top: `${Math.random() * 100}%`,
            width: `${40 + Math.random() * 80}px`,
            height: `${40 + Math.random() * 80}px`,
            animationDelay: `${Math.random() * 8}s`,
          }}
        />
      ))}
    </div>
  );
}

// Magical Sparkles
function Sparkles({ count = 15 }: { count?: number }) {
  return (
    <div className="fixed inset-0 overflow-hidden pointer-events-none z-[2]">
      {Array.from({ length: count }).map((_, i) => (
        <div
          key={i}
          className="sparkle"
          style={{
            left: `${Math.random() * 100}%`,
            top: `${Math.random() * 100}%`,
            animationDelay: `${Math.random() * 2}s`,
            animationDuration: `${1.5 + Math.random() * 1.5}s`,
          }}
        />
      ))}
    </div>
  );
}

// Light Rays
function LightRays({ count = 5 }: { count?: number }) {
  return (
    <div className="fixed inset-0 overflow-hidden pointer-events-none z-[1]">
      {Array.from({ length: count }).map((_, i) => (
        <div
          key={i}
          className="light-ray"
          style={{
            left: `${15 + i * 20}%`,
            top: '0',
            '--ray-angle': `${-15 + Math.random() * 30}deg`,
            animationDelay: `${i * 1.2}s`,
            height: `${100 + Math.random() * 100}px`,
            opacity: 0.2 + Math.random() * 0.2,
          } as React.CSSProperties}
        />
      ))}
    </div>
  );
}

// Aurora background (enhanced)
function AuroraBackground() {
  return (
    <div className="aurora-bg">
      <div className="aurora-layer" />
      <div className="aurora-layer" />
      <div className="aurora-layer" />
    </div>
  );
}

export default function LoginPage() {
  const router = useRouter();
  const { login, session, isLoading, error, setLoading, setError, clearError } = useAuthStore();
  const cardRef = useRef<HTMLElement>(null);

  const [accessCode, setAccessCode] = useState('');
  const [isShaking, setIsShaking] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [tilt, setTilt] = useState({ x: 0, y: 0 });

  // Typing effect for title
  const { displayedText, isComplete } = useTypingEffect('SİSİFOS KİTAP EVİ', 80, 800);

  // Handle hydration mismatch
  useEffect(() => {
    setMounted(true);
  }, []);

  // Redirect if already authenticated
  useEffect(() => {
    if (mounted && session?.isAuthenticated) {
      router.push('/library');
    }
  }, [mounted, session, router]);

  // Shake animation on error
  useEffect(() => {
    if (error) {
      setIsShaking(true);
      const timer = setTimeout(() => setIsShaking(false), 500);
      return () => clearTimeout(timer);
    }
  }, [error]);

  // 3D Tilt effect handler
  const handleMouseMove = useCallback((e: React.MouseEvent<HTMLElement>) => {
    if (!cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const centerX = rect.width / 2;
    const centerY = rect.height / 2;
    const rotateX = ((y - centerY) / centerY) * -8;
    const rotateY = ((x - centerX) / centerX) * 8;
    setTilt({ x: rotateX, y: rotateY });
  }, []);

  const handleMouseLeave = useCallback(() => {
    setTilt({ x: 0, y: 0 });
  }, []);

  /**
   * Handle form submission
   */
  const handleSubmit = useCallback(async (e: FormEvent) => {
    e.preventDefault();

    // Clear previous errors
    clearError();

    // Validate input
    const trimmedCode = accessCode.trim();
    if (!trimmedCode) {
      setError('Please enter your access code');
      return;
    }

    if (trimmedCode.length < 3) {
      setError('Access code is too short');
      return;
    }

    // Start loading
    setLoading(true);

    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ accessCode: trimmedCode }),
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.error || 'Authentication failed');
        return;
      }

      // Successful login
      login({
        userId: data.user.userId,
        clientName: data.user.clientName,
        accessCode: trimmedCode.toUpperCase(),
        ownedBookIds: data.user.ownedBookIds,
      });

      // Redirect to library
      router.push('/library');

    } catch (err) {
      console.error('Login error:', err);
      setError('Connection error. Please try again.');
    }
  }, [accessCode, clearError, login, router, setError, setLoading]);

  // Show loading state while checking authentication
  if (!mounted) {
    return (
      <div className="min-h-screen-ios flex items-center justify-center bg-gray-900">
        <div className="animate-spin-slow">
          <i className="fas fa-spinner text-4xl text-gold-500" style={{ color: '#E5C375' }}></i>
        </div>
      </div>
    );
  }

  return (
    <div
      className="bg-gray-900 text-white font-sans antialiased min-h-screen-ios flex items-center justify-center relative overflow-hidden"
      style={{
        backgroundImage: `linear-gradient(rgba(0, 0, 0, 0.7), rgba(0, 0, 0, 0.7)), url('https://lh3.googleusercontent.com/aida-public/AB6AXuCEKueIZ5DLMRYBqigH5i5qLTsjMYaudwYgmVz1Jc7wwxsMz3swEz5LZgbPPa-8LH56oJSa6ES0yQAzHUu9dT1CCXrw8O29Qb9jCSMTlvrIDpEEX6DbYBXqi43aTMeOxXvCcoO3oyDMtkqyomisq36FT72rYVE3arFJp1U5oJOF0ZEXhCGUoFsu8CKPJZse21IUNm485HZQsMQ0Ts6cBZeGW6hMfvl-8nbAMVWSHBrOc1A2ROtiYVhSXuA1J9-jeS6i38pxz7HKgCxZ')`,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        backgroundRepeat: 'no-repeat',
      }}
    >
      {/* Aurora Background Effect */}
      <AuroraBackground />

      {/* Stars */}
      <Stars count={40} />

      {/* Floating Orbs */}
      <FloatingOrbs />

      {/* Dust Motes */}
      <DustMotes count={25} />

      {/* Bokeh Effect */}
      <Bokeh count={10} />

      {/* Magical Sparkles */}
      <Sparkles count={20} />

      {/* Light Rays */}
      <LightRays count={6} />

      {/* Main Content Area */}
      <main className="relative z-10 w-full max-w-md px-6 min-h-screen flex flex-col items-center justify-center tilt-container">

        {/* Login Card with all effects */}
        <motion.section
          ref={cardRef}
          initial={{ opacity: 0, y: 20, scale: 0.95 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.6, ease: 'easeOut' }}
          onMouseMove={handleMouseMove}
          onMouseLeave={handleMouseLeave}
          className={`glass-card gradient-border shimmer-effect tilt-card w-full rounded-2xl px-5 py-10 flex flex-col items-center gap-6 ${isShaking ? 'animate-shake' : ''}`}
          style={{
            transform: `perspective(1000px) rotateX(${tilt.x}deg) rotateY(${tilt.y}deg)`,
          }}
        >

          {/* Card Header */}
          <header className="flex flex-col items-center text-center gap-4 w-full relative z-10">
            {/* Logo Icon with glow and flip effect */}
            <motion.img
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ delay: 0.2, duration: 0.4 }}
              alt="Open Book Logo"
              className="w-20 h-auto object-contain animate-logo-glow animate-book-flip"
              src="https://lh3.googleusercontent.com/aida-public/AB6AXuDF8lbxizNK-R0CO93MDXSjX2hh4KgU971szoR9zwtdgoe2_DOVvRD_xzVFCu3EqZqVsZGHSpHSbM3dfRBWU1RZCC8WDYCXeKWoGkt27VH6z_31-g59rd-2C0lgF3ZllkKgjUPoHzzCeQZHpLNgWKPyBKycoS0xp7J5BsLiZjjDgbkzCZh3zZex_ILu5rm-yZCUISe_OZe-o9uaex814s2WkPOFmWfhfBXJv14fCbux0Qqdd2f96JXCVd31qeBlDYl6DOUFau96Rosl"
              style={{ mixBlendMode: 'screen', width: '80px' }}
            />

            {/* Typography: Title with typing effect & Subtitle */}
            <div className="space-y-2 w-full text-center">
              <motion.h1
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.3, duration: 0.4 }}
                className="font-serif font-semibold tracking-wide leading-tight animate-glow-pulse"
                style={{ fontSize: '32px', color: '#E5C375', minHeight: '80px' }}
              >
                {displayedText.split(' ').map((word, i) => (
                  <span key={i}>
                    {word}
                    {i === 0 && <br />}
                    {i > 0 && ' '}
                  </span>
                ))}
                {!isComplete && <span className="typing-cursor" />}
              </motion.h1>
              <motion.p
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.4, duration: 0.4 }}
                className="font-light tracking-wide font-sans"
                style={{ color: '#E0E0E0', fontSize: '14px', marginBottom: '30px' }}
              >
                Dijital kütüphane deneyiminizin kilidini açın.
              </motion.p>
            </div>
          </header>

          {/* Input Form */}
          <motion.form
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.5, duration: 0.4 }}
            className="w-full space-y-6 mt-2 relative z-10"
            onSubmit={handleSubmit}
          >
            {/* Access Code Input Group */}
            <div className="space-y-2">
              <label
                className="block text-xs uppercase tracking-widest text-gray-400 font-medium ml-1"
                htmlFor="access-code"
              >
                Erişim Kodu
              </label>
              <div className="relative group">
                {/* Icon container */}
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                  <i className="fas fa-key text-lg" style={{ color: '#C5A059' }}></i>
                </div>

                {/* Input Field */}
                <input
                  type="text"
                  id="access-code"
                  value={accessCode}
                  onChange={(e) => {
                    setAccessCode(e.target.value);
                    if (error) clearError();
                  }}
                  className="input-gold block w-full pl-12 pr-4 py-3.5 rounded-lg text-white font-mono text-lg tracking-wider"
                  placeholder="Örn: DEMO-ACCESS-FREE"
                  autoComplete="off"
                  autoCapitalize="characters"
                  spellCheck={false}
                  disabled={isLoading}
                />
              </div>

              {/* Error Message */}
              <AnimatePresence>
                {error && (
                  <motion.p
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    className="text-red-400 text-sm mt-2 ml-1 flex items-center gap-2"
                  >
                    <i className="fas fa-exclamation-circle"></i>
                    {error}
                  </motion.p>
                )}
              </AnimatePresence>
            </div>

            {/* Validate Button */}
            <button
              type="submit"
              disabled={isLoading}
              className="btn-gold w-full group relative flex justify-center items-center gap-2 py-3.5 px-4 border border-transparent text-sm font-bold rounded-lg disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isLoading ? (
                <>
                  <i className="fas fa-spinner animate-spin"></i>
                  <span>Doğrulanıyor...</span>
                </>
              ) : (
                <>
                  <span>Kodu Doğrula</span>
                  <i className="fas fa-magic group-hover:animate-pulse"></i>
                </>
              )}
            </button>
          </motion.form>

          {/* Card Footer */}
          <footer className="mt-4 flex flex-col items-center gap-4 text-xs text-gray-400 relative z-10">
            <div className="flex items-center gap-2 opacity-80">
              <i className="fas fa-shield-alt text-white"></i>
              <span>256-bit Güvenli Şifreleme</span>
            </div>
            <a
              href="#"
              className="flex items-center gap-2 hover:opacity-80 transition-opacity"
              style={{ color: 'rgba(229, 195, 117, 0.8)' }}
            >
              <i className="fas fa-question-circle"></i>
              <span>Yardım &amp; Destek</span>
            </a>
          </footer>
        </motion.section>

      </main>
    </div>
  );
}
