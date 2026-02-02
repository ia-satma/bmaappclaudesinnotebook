'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Calendar, Users, Sparkles, ChevronRight,
  Mail, ArrowRight, CheckCircle, Loader2,
  MapPin, Star, Award, Mic
} from 'lucide-react';
import Link from 'next/link';

export default function HomePage() {
  const [email, setEmail] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isSent, setIsSent] = useState(false);
  const [error, setError] = useState('');
  const [countdown, setCountdown] = useState({ days: 0, hours: 0, minutes: 0 });

  // Cuenta regresiva hasta el evento: 19 de Febrero 2026 - Parque Fundidora, Monterrey
  useEffect(() => {
    const eventDate = new Date('2026-02-19T06:00:00');

    const updateCountdown = () => {
      const now = new Date();
      const diff = eventDate.getTime() - now.getTime();

      if (diff > 0) {
        setCountdown({
          days: Math.floor(diff / (1000 * 60 * 60 * 24)),
          hours: Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60)),
          minutes: Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60)),
        });
      }
    };

    updateCountdown();
    const interval = setInterval(updateCountdown, 60000);
    return () => clearInterval(interval);
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    try {
      const res = await fetch('/api/auth/magic-link', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });

      const data = await res.json();

      if (data.success) {
        setIsSent(true);
      } else {
        setError(data.error || 'Error enviando el enlace');
      }
    } catch {
      setError('Error de conexión. Intenta de nuevo.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-bma-dark via-bma-primary to-bma-accent">
      {/* Header */}
      <header className="safe-top px-6 pt-8">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="text-3xl">⚖️</span>
            <span className="text-white font-display font-bold text-xl">BMA 2026</span>
          </div>
          <span className="badge bg-bma-secondary/20 text-bma-secondary text-xs">
            XX Congreso Nacional
          </span>
        </div>
      </header>

      {/* Hero Section */}
      <section className="px-6 pt-10 pb-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
        >
          <h1 className="text-4xl md:text-5xl font-display font-bold text-white leading-tight">
            XX Congreso <br />
            <span className="text-bma-secondary">Nacional de Abogados</span>
          </h1>
          <p className="mt-4 text-lg text-blue-100 max-w-md">
            El epicentro del liderazgo jurídico en México. 3 días de conocimiento, networking y experiencias únicas.
          </p>

          {/* Location Badge */}
          <div className="mt-4 inline-flex items-center gap-2 glass rounded-full px-4 py-2">
            <MapPin className="w-4 h-4 text-bma-secondary" />
            <span className="text-white text-sm">
              Parque Fundidora - Nave Lewis, <strong>Monterrey</strong>
            </span>
          </div>
        </motion.div>

        {/* Countdown - Bento Style */}
        <motion.div
          className="mt-6 grid grid-cols-3 gap-3"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
        >
          {[
            { value: countdown.days, label: 'Días' },
            { value: countdown.hours, label: 'Horas' },
            { value: countdown.minutes, label: 'Minutos' },
          ].map((item) => (
            <div
              key={item.label}
              className="glass rounded-2xl p-4 text-center"
            >
              <div className="text-3xl font-bold text-white">{item.value}</div>
              <div className="text-xs text-blue-100 uppercase tracking-wider">{item.label}</div>
            </div>
          ))}
        </motion.div>

        {/* Event Date */}
        <motion.p
          className="mt-3 text-center text-bma-secondary font-semibold"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.4 }}
        >
          📅 19 - 21 de Febrero 2026
        </motion.p>
      </section>

      {/* Stats Row */}
      <section className="px-6 pb-6">
        <motion.div
          className="grid grid-cols-3 gap-3"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.3 }}
        >
          <div className="text-center">
            <div className="text-2xl font-bold text-white">600+</div>
            <div className="text-xs text-blue-100">Asistentes</div>
          </div>
          <div className="text-center border-x border-white/20">
            <div className="text-2xl font-bold text-bma-secondary">80+</div>
            <div className="text-xs text-blue-100">Ponentes</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-white">3</div>
            <div className="text-xs text-blue-100">Días</div>
          </div>
        </motion.div>
      </section>

      {/* Features Bento Grid */}
      <section className="px-6 pb-6">
        <div className="bento-grid">
          <motion.div
            className="bento-card-sm bg-gradient-to-br from-bma-secondary to-yellow-500 p-4"
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
          >
            <Calendar className="w-8 h-8 text-bma-dark mb-2" />
            <h3 className="font-semibold text-bma-dark">Agenda Smart</h3>
            <p className="text-sm text-bma-dark/70">Personaliza tu experiencia</p>
          </motion.div>

          <motion.div
            className="bento-card-sm bg-white p-4"
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
          >
            <Users className="w-8 h-8 text-bma-primary mb-2" />
            <h3 className="font-semibold text-bma-dark">Networking AI</h3>
            <p className="text-sm text-gray-500">Matches inteligentes</p>
          </motion.div>

          <motion.div
            className="bento-card-sm bg-white p-4"
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
          >
            <Mic className="w-8 h-8 text-bma-primary mb-2" />
            <h3 className="font-semibold text-bma-dark">80 Ponentes</h3>
            <p className="text-sm text-gray-500">Expertos de alto nivel</p>
          </motion.div>

          <motion.div
            className="bento-card-sm bg-gradient-to-br from-bma-primary to-bma-accent p-4"
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
          >
            <Sparkles className="w-8 h-8 text-bma-secondary mb-2" />
            <h3 className="font-semibold text-white">Engagement Vivo</h3>
            <p className="text-sm text-blue-100">Q&A en tiempo real</p>
          </motion.div>
        </div>
      </section>

      {/* Pricing Preview */}
      <section className="px-6 pb-6">
        <motion.div
          className="glass rounded-2xl p-4"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.5 }}
        >
          <h3 className="text-white font-semibold mb-3 flex items-center gap-2">
            <Award className="w-5 h-5 text-bma-secondary" />
            Tipos de Registro
          </h3>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between text-blue-100">
              <span>Social (Acompañantes)</span>
              <span className="text-white font-semibold">$10,440 MXN</span>
            </div>
            <div className="flex justify-between text-blue-100">
              <span>Sesiones Académicas</span>
              <span className="text-white font-semibold">$15,660 MXN</span>
            </div>
            <div className="flex justify-between text-bma-secondary">
              <span className="font-medium">Todo Incluido ⭐</span>
              <span className="font-bold">$18,560 MXN</span>
            </div>
          </div>
        </motion.div>
      </section>

      {/* Login Section */}
      <section className="px-6 pb-12">
        <motion.div
          className="glass rounded-3xl p-6"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.6 }}
        >
          <AnimatePresence mode="wait">
            {!isSent ? (
              <motion.div
                key="form"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
              >
                <h2 className="text-xl font-bold text-white mb-2">
                  Accede sin contraseña ✨
                </h2>
                <p className="text-blue-100 text-sm mb-4">
                  Te enviamos un enlace mágico a tu correo para ingresar al instante.
                </p>

                <form onSubmit={handleSubmit} className="space-y-4">
                  <div className="relative">
                    <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="tu@email.com"
                      required
                      className="input-bma pl-12 bg-white/90"
                    />
                  </div>

                  {error && (
                    <p className="text-red-300 text-sm">{error}</p>
                  )}

                  <button
                    type="submit"
                    disabled={isLoading}
                    className="w-full btn-bma-secondary flex items-center justify-center gap-2"
                  >
                    {isLoading ? (
                      <Loader2 className="w-5 h-5 animate-spin" />
                    ) : (
                      <>
                        Enviar enlace mágico
                        <ArrowRight className="w-5 h-5" />
                      </>
                    )}
                  </button>
                </form>

                <p className="mt-4 text-center text-blue-100 text-xs">
                  ¿Aún no tienes boleto?{' '}
                  <a
                    href="https://congresobma2026.com"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-bma-secondary underline"
                  >
                    Regístrate aquí
                  </a>
                </p>
              </motion.div>
            ) : (
              <motion.div
                key="success"
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                className="text-center py-4"
              >
                <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-green-500/20 flex items-center justify-center">
                  <CheckCircle className="w-8 h-8 text-green-400" />
                </div>
                <h3 className="text-xl font-bold text-white mb-2">
                  ¡Revisa tu correo!
                </h3>
                <p className="text-blue-100">
                  Enviamos un enlace mágico a <strong className="text-white">{email}</strong>
                </p>
                <button
                  onClick={() => setIsSent(false)}
                  className="mt-4 text-bma-secondary underline text-sm"
                >
                  Usar otro correo
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      </section>

      {/* Footer */}
      <footer className="safe-bottom px-6 py-8 text-center text-blue-200 text-sm">
        <p>© 2026 Barra Mexicana de Abogados</p>
        <p className="mt-1 text-xs text-blue-300/70">
          Parque Fundidora - Nave Lewis, Monterrey, N.L.
        </p>
        <div className="mt-3 flex justify-center gap-4">
          <Link href="/privacy" className="hover:text-white transition-colors">Privacidad</Link>
          <Link href="/terms" className="hover:text-white transition-colors">Términos</Link>
          <a
            href="https://congresobma2026.com"
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-white transition-colors"
          >
            Sitio Oficial
          </a>
        </div>
      </footer>
    </div>
  );
}
