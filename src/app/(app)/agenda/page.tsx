'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Calendar, Clock, MapPin, Users, Star, Filter,
  ChevronRight, Grid3X3, List, Play, QrCode,
  AlertCircle, Check
} from 'lucide-react';
import { format, isToday, isTomorrow, parseISO } from 'date-fns';
import { es } from 'date-fns/locale';

// Tipos
interface Session {
  id: string;
  title: string;
  description: string;
  speakers: string[];
  type: 'keynote' | 'panel' | 'workshop' | 'networking' | 'break';
  room: string;
  startsAt: string;
  endsAt: string;
  isLive?: boolean;
  isAdded?: boolean;
  tags: string[];
  maxCapacity?: number;
  currentAttendees?: number;
}

// Mock data - En producción vendría de la API
const MOCK_SESSIONS: Session[] = [
  {
    id: '1',
    title: 'Keynote: El Futuro del Derecho con IA',
    description: 'Explorando cómo la inteligencia artificial está transformando la práctica legal.',
    speakers: ['Dr. Carlos Mendoza'],
    type: 'keynote',
    room: 'Auditorio Principal',
    startsAt: '2026-03-15T09:00:00',
    endsAt: '2026-03-15T10:00:00',
    isLive: true,
    tags: ['IA', 'Innovación', 'Tendencias'],
    maxCapacity: 500,
    currentAttendees: 342,
  },
  {
    id: '2',
    title: 'Panel: Compliance en la Era Digital',
    description: 'Mejores prácticas para implementar programas de compliance efectivos.',
    speakers: ['Lic. María García', 'Mtro. Juan López', 'Dra. Ana Ruiz'],
    type: 'panel',
    room: 'Sala B',
    startsAt: '2026-03-15T10:30:00',
    endsAt: '2026-03-15T12:00:00',
    tags: ['Compliance', 'Corporativo'],
  },
  {
    id: '3',
    title: 'Networking Lunch',
    description: 'Conecta con otros asistentes durante el almuerzo.',
    speakers: [],
    type: 'networking',
    room: 'Terraza',
    startsAt: '2026-03-15T12:00:00',
    endsAt: '2026-03-15T14:00:00',
    tags: ['Networking'],
  },
  {
    id: '4',
    title: 'Workshop: Legal Design Thinking',
    description: 'Aprende a aplicar metodologías de diseño en servicios legales.',
    speakers: ['Mtro. Roberto Sánchez'],
    type: 'workshop',
    room: 'Sala C',
    startsAt: '2026-03-15T14:00:00',
    endsAt: '2026-03-15T16:00:00',
    tags: ['Innovación', 'Práctica'],
    maxCapacity: 40,
    currentAttendees: 38,
  },
];

export default function AgendaPage() {
  const [view, setView] = useState<'grid' | 'list'>('grid');
  const [sessions, setSessions] = useState<Session[]>(MOCK_SESSIONS);
  const [mySchedule, setMySchedule] = useState<string[]>([]);
  const [filter, setFilter] = useState<string | null>(null);

  // Cargar agenda guardada de localStorage (modo offline)
  useEffect(() => {
    const saved = localStorage.getItem('bma_schedule');
    if (saved) {
      setMySchedule(JSON.parse(saved));
    }
  }, []);

  // Guardar cambios en localStorage
  const toggleSession = (sessionId: string) => {
    const newSchedule = mySchedule.includes(sessionId)
      ? mySchedule.filter(id => id !== sessionId)
      : [...mySchedule, sessionId];

    setMySchedule(newSchedule);
    localStorage.setItem('bma_schedule', JSON.stringify(newSchedule));

    // También sincronizar con el servidor si hay conexión
    if (navigator.onLine) {
      fetch('/api/agenda/schedule', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sessionId, action: mySchedule.includes(sessionId) ? 'remove' : 'add' }),
      }).catch(console.error);
    }
  };

  // Detectar conflictos de horario
  const hasConflict = (session: Session): Session | null => {
    return sessions.find(s =>
      mySchedule.includes(s.id) &&
      s.id !== session.id &&
      parseISO(s.startsAt) < parseISO(session.endsAt) &&
      parseISO(s.endsAt) > parseISO(session.startsAt)
    ) || null;
  };

  const getTypeStyle = (type: Session['type']) => {
    switch (type) {
      case 'keynote': return 'bg-bma-secondary/20 text-bma-secondary border-bma-secondary';
      case 'panel': return 'bg-blue-100 text-blue-800 border-blue-300';
      case 'workshop': return 'bg-purple-100 text-purple-800 border-purple-300';
      case 'networking': return 'bg-green-100 text-green-800 border-green-300';
      case 'break': return 'bg-gray-100 text-gray-600 border-gray-300';
    }
  };

  const filteredSessions = filter
    ? sessions.filter(s => s.tags.includes(filter) || s.type === filter)
    : sessions;

  return (
    <div className="space-y-6">
      {/* Header con fecha y controles */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-bma-dark">Agenda</h1>
          <p className="text-gray-500 text-sm">
            {format(new Date('2026-03-15'), "EEEE d 'de' MMMM", { locale: es })}
          </p>
        </div>

        <div className="flex items-center gap-2">
          {/* Toggle Vista */}
          <div className="flex bg-gray-100 rounded-xl p-1">
            <button
              onClick={() => setView('grid')}
              className={`p-2 rounded-lg transition-colors ${
                view === 'grid' ? 'bg-white shadow-sm' : ''
              }`}
            >
              <Grid3X3 className="w-5 h-5 text-gray-600" />
            </button>
            <button
              onClick={() => setView('list')}
              className={`p-2 rounded-lg transition-colors ${
                view === 'list' ? 'bg-white shadow-sm' : ''
              }`}
            >
              <List className="w-5 h-5 text-gray-600" />
            </button>
          </div>

          {/* Filtro */}
          <button className="p-2 bg-gray-100 rounded-xl">
            <Filter className="w-5 h-5 text-gray-600" />
          </button>
        </div>
      </div>

      {/* Quick Stats - Bento Cards */}
      <div className="grid grid-cols-2 gap-3">
        <motion.div
          className="bento-card-sm bg-gradient-to-br from-bma-primary to-bma-accent p-4"
          whileTap={{ scale: 0.98 }}
        >
          <QrCode className="w-8 h-8 text-white/80 mb-2" />
          <p className="text-white/70 text-xs">Tu código de acceso</p>
          <p className="text-white font-bold">Ver QR</p>
        </motion.div>

        <motion.div
          className="bento-card-sm bg-white p-4"
          whileTap={{ scale: 0.98 }}
        >
          <Calendar className="w-8 h-8 text-bma-primary mb-2" />
          <p className="text-gray-500 text-xs">Sesiones agendadas</p>
          <p className="text-bma-dark font-bold text-xl">{mySchedule.length}</p>
        </motion.div>
      </div>

      {/* Sesión en vivo destacada */}
      {sessions.find(s => s.isLive) && (
        <motion.div
          className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-red-500 to-red-600 p-4"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full -translate-y-1/2 translate-x-1/2" />

          <div className="flex items-start justify-between">
            <div>
              <div className="flex items-center gap-2 mb-2">
                <span className="badge bg-white/20 text-white">
                  <span className="w-2 h-2 bg-white rounded-full animate-pulse mr-1"></span>
                  En vivo ahora
                </span>
              </div>
              <h3 className="text-lg font-bold text-white">
                {sessions.find(s => s.isLive)?.title}
              </h3>
              <p className="text-red-100 text-sm mt-1">
                {sessions.find(s => s.isLive)?.room}
              </p>
            </div>

            <button className="bg-white rounded-xl p-3">
              <Play className="w-6 h-6 text-red-500" />
            </button>
          </div>
        </motion.div>
      )}

      {/* Lista de sesiones */}
      <div className={view === 'grid' ? 'bento-grid' : 'space-y-4'}>
        <AnimatePresence>
          {filteredSessions.map((session, index) => {
            const isAdded = mySchedule.includes(session.id);
            const conflict = !isAdded && hasConflict(session);

            return (
              <motion.div
                key={session.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
                className={`${
                  view === 'grid'
                    ? session.type === 'keynote' ? 'bento-card-md' : 'bento-card-sm'
                    : 'bento-card-sm'
                } ${isAdded ? 'ring-2 ring-bma-secondary' : ''}`}
              >
                <div className="h-full p-4 flex flex-col">
                  {/* Header */}
                  <div className="flex items-start justify-between mb-2">
                    <span className={`badge border ${getTypeStyle(session.type)}`}>
                      {session.type === 'keynote' && '⭐'}
                      {session.type}
                    </span>

                    {session.isLive && (
                      <span className="badge-live">En vivo</span>
                    )}
                  </div>

                  {/* Content */}
                  <h3 className="font-semibold text-bma-dark line-clamp-2 flex-grow">
                    {session.title}
                  </h3>

                  {session.speakers.length > 0 && (
                    <p className="text-sm text-gray-500 mt-1">
                      {session.speakers.join(', ')}
                    </p>
                  )}

                  {/* Meta */}
                  <div className="flex items-center gap-3 mt-3 text-xs text-gray-400">
                    <span className="flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      {format(parseISO(session.startsAt), 'HH:mm')}
                    </span>
                    <span className="flex items-center gap-1">
                      <MapPin className="w-3 h-3" />
                      {session.room}
                    </span>
                    {session.maxCapacity && (
                      <span className="flex items-center gap-1">
                        <Users className="w-3 h-3" />
                        {session.currentAttendees}/{session.maxCapacity}
                      </span>
                    )}
                  </div>

                  {/* Conflicto alert */}
                  {conflict && (
                    <div className="mt-2 p-2 bg-yellow-50 rounded-lg flex items-center gap-2 text-xs text-yellow-700">
                      <AlertCircle className="w-4 h-4" />
                      <span>Conflicto con: {conflict.title.slice(0, 20)}...</span>
                    </div>
                  )}

                  {/* Action button */}
                  <button
                    onClick={() => toggleSession(session.id)}
                    className={`mt-3 w-full py-2 rounded-xl text-sm font-medium flex items-center justify-center gap-2 transition-all ${
                      isAdded
                        ? 'bg-bma-secondary/20 text-bma-secondary'
                        : 'bg-bma-primary/10 text-bma-primary hover:bg-bma-primary/20'
                    }`}
                  >
                    {isAdded ? (
                      <>
                        <Check className="w-4 h-4" />
                        En tu agenda
                      </>
                    ) : (
                      <>
                        <Star className="w-4 h-4" />
                        Agregar
                      </>
                    )}
                  </button>
                </div>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>
    </div>
  );
}
