'use client';

import { useState, useEffect } from 'react';
import { motion, useMotionValue, useTransform, AnimatePresence } from 'framer-motion';
import {
  Heart, X, MessageCircle, Briefcase, MapPin,
  Sparkles, ChevronRight, Users, Star
} from 'lucide-react';

interface NetworkProfile {
  id: string;
  fullName: string;
  photoUrl: string;
  company: string;
  position: string;
  specialties: string[];
  lookingFor: string[];
  bio: string;
  matchScore?: number;
}

// Mock profiles - En producción vendrían de la API con algoritmo de matchmaking
const MOCK_PROFILES: NetworkProfile[] = [
  {
    id: '1',
    fullName: 'María García López',
    photoUrl: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Maria',
    company: 'García & Asociados',
    position: 'Socia Fundadora',
    specialties: ['Derecho Corporativo', 'M&A', 'Compliance'],
    lookingFor: ['Socios estratégicos', 'Intercambio de conocimiento'],
    bio: 'Especialista en fusiones y adquisiciones con 15 años de experiencia en el sector energético.',
    matchScore: 92,
  },
  {
    id: '2',
    fullName: 'Carlos Rodríguez Pérez',
    photoUrl: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Carlos',
    company: 'Tech Legal MX',
    position: 'Director Legal',
    specialties: ['Derecho Digital', 'Propiedad Intelectual', 'Startups'],
    lookingFor: ['Clientes potenciales', 'Networking general'],
    bio: 'Apasionado por la intersección entre derecho y tecnología. Asesoro startups y empresas tech.',
    matchScore: 87,
  },
  {
    id: '3',
    fullName: 'Ana Martínez Ruiz',
    photoUrl: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Ana',
    company: 'Martínez Abogados',
    position: 'Asociada Senior',
    specialties: ['Litigio Civil', 'Arbitraje', 'Mediación'],
    lookingFor: ['Intercambio de conocimiento', 'Oportunidades laborales'],
    bio: 'Litigante con experiencia en casos complejos de arbitraje internacional.',
    matchScore: 78,
  },
];

function SwipeCard({
  profile,
  onSwipe,
  isTop,
}: {
  profile: NetworkProfile;
  onSwipe: (direction: 'left' | 'right') => void;
  isTop: boolean;
}) {
  const x = useMotionValue(0);
  const rotate = useTransform(x, [-200, 200], [-25, 25]);
  const opacity = useTransform(x, [-200, -100, 0, 100, 200], [0, 1, 1, 1, 0]);

  // Indicadores de like/nope
  const likeOpacity = useTransform(x, [0, 100], [0, 1]);
  const nopeOpacity = useTransform(x, [-100, 0], [1, 0]);

  const handleDragEnd = (_: any, info: any) => {
    if (info.offset.x > 100) {
      onSwipe('right');
    } else if (info.offset.x < -100) {
      onSwipe('left');
    }
  };

  if (!isTop) {
    return (
      <div className="network-card bg-gradient-to-b from-gray-100 to-gray-200 scale-95 opacity-60" />
    );
  }

  return (
    <motion.div
      className="network-card cursor-grab active:cursor-grabbing"
      drag="x"
      dragConstraints={{ left: 0, right: 0 }}
      style={{ x, rotate, opacity }}
      onDragEnd={handleDragEnd}
      whileDrag={{ scale: 1.02 }}
    >
      {/* Like/Nope indicators */}
      <motion.div
        className="absolute top-8 right-8 z-10 px-4 py-2 border-4 border-green-500 rounded-xl rotate-12"
        style={{ opacity: likeOpacity }}
      >
        <span className="text-green-500 font-bold text-2xl">LIKE</span>
      </motion.div>
      <motion.div
        className="absolute top-8 left-8 z-10 px-4 py-2 border-4 border-red-500 rounded-xl -rotate-12"
        style={{ opacity: nopeOpacity }}
      >
        <span className="text-red-500 font-bold text-2xl">NOPE</span>
      </motion.div>

      {/* Card content */}
      <div className="h-full flex flex-col">
        {/* Photo */}
        <div className="relative h-2/3 bg-gradient-to-br from-bma-primary to-bma-accent">
          <img
            src={profile.photoUrl}
            alt={profile.fullName}
            className="w-full h-full object-cover"
          />

          {/* Match score badge */}
          {profile.matchScore && (
            <div className="absolute top-4 left-4 glass rounded-full px-3 py-1 flex items-center gap-1">
              <Sparkles className="w-4 h-4 text-bma-secondary" />
              <span className="text-white font-semibold text-sm">{profile.matchScore}% match</span>
            </div>
          )}

          {/* Gradient overlay */}
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />

          {/* Name overlay */}
          <div className="absolute bottom-4 left-4 right-4">
            <h2 className="text-2xl font-bold text-white">{profile.fullName}</h2>
            <p className="text-white/80 flex items-center gap-1">
              <Briefcase className="w-4 h-4" />
              {profile.position} @ {profile.company}
            </p>
          </div>
        </div>

        {/* Info */}
        <div className="flex-1 p-4 space-y-3">
          <p className="text-gray-600 text-sm line-clamp-2">{profile.bio}</p>

          <div className="flex flex-wrap gap-1">
            {profile.specialties.slice(0, 3).map((spec) => (
              <span
                key={spec}
                className="px-2 py-1 bg-bma-primary/10 text-bma-primary text-xs rounded-full"
              >
                {spec}
              </span>
            ))}
          </div>

          <div className="text-xs text-gray-400">
            Busca: {profile.lookingFor.join(', ')}
          </div>
        </div>
      </div>
    </motion.div>
  );
}

export default function NetworkingPage() {
  const [profiles, setProfiles] = useState(MOCK_PROFILES);
  const [matches, setMatches] = useState<NetworkProfile[]>([]);
  const [showMatch, setShowMatch] = useState<NetworkProfile | null>(null);

  const handleSwipe = (direction: 'left' | 'right') => {
    const currentProfile = profiles[0];

    if (direction === 'right') {
      // Simular match (en producción, verificar si hay mutual like)
      const isMatch = Math.random() > 0.5; // 50% de probabilidad de match

      if (isMatch) {
        setMatches([...matches, currentProfile]);
        setShowMatch(currentProfile);
      }

      // Enviar like al servidor
      fetch('/api/networking/like', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ toUserId: currentProfile.id }),
      }).catch(console.error);
    }

    // Remover perfil actual
    setProfiles(profiles.slice(1));
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-bma-dark">Networking</h1>
          <p className="text-gray-500 text-sm">Conecta con abogados afines</p>
        </div>

        <button className="relative p-2 bg-white rounded-xl shadow-sm">
          <MessageCircle className="w-6 h-6 text-bma-primary" />
          {matches.length > 0 && (
            <span className="absolute -top-1 -right-1 w-5 h-5 bg-bma-secondary text-bma-dark text-xs font-bold rounded-full flex items-center justify-center">
              {matches.length}
            </span>
          )}
        </button>
      </div>

      {/* Stats cards */}
      <div className="grid grid-cols-3 gap-3">
        <div className="bento-card-sm p-3 text-center">
          <Users className="w-6 h-6 text-bma-primary mx-auto mb-1" />
          <p className="text-lg font-bold text-bma-dark">{profiles.length}</p>
          <p className="text-xs text-gray-500">Perfiles</p>
        </div>
        <div className="bento-card-sm p-3 text-center bg-gradient-to-br from-bma-secondary to-yellow-400">
          <Heart className="w-6 h-6 text-bma-dark mx-auto mb-1" />
          <p className="text-lg font-bold text-bma-dark">{matches.length}</p>
          <p className="text-xs text-bma-dark/70">Matches</p>
        </div>
        <div className="bento-card-sm p-3 text-center">
          <Star className="w-6 h-6 text-bma-primary mx-auto mb-1" />
          <p className="text-lg font-bold text-bma-dark">89%</p>
          <p className="text-xs text-gray-500">Tu score</p>
        </div>
      </div>

      {/* Swipe area */}
      <div className="relative h-[450px]">
        {profiles.length > 0 ? (
          <AnimatePresence>
            {profiles.slice(0, 2).map((profile, index) => (
              <SwipeCard
                key={profile.id}
                profile={profile}
                onSwipe={handleSwipe}
                isTop={index === 0}
              />
            ))}
          </AnimatePresence>
        ) : (
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="h-full flex flex-col items-center justify-center text-center p-8"
          >
            <div className="w-20 h-20 bg-bma-primary/10 rounded-full flex items-center justify-center mb-4">
              <Users className="w-10 h-10 text-bma-primary" />
            </div>
            <h3 className="text-xl font-bold text-bma-dark mb-2">
              ¡Has visto todos los perfiles!
            </h3>
            <p className="text-gray-500">
              Vuelve más tarde para ver nuevos abogados o revisa tus matches.
            </p>
          </motion.div>
        )}
      </div>

      {/* Action buttons */}
      {profiles.length > 0 && (
        <div className="flex items-center justify-center gap-6">
          <button
            onClick={() => handleSwipe('left')}
            className="w-16 h-16 bg-white rounded-full shadow-lg flex items-center justify-center hover:scale-110 transition-transform active:scale-95"
          >
            <X className="w-8 h-8 text-red-500" />
          </button>

          <button
            onClick={() => handleSwipe('right')}
            className="w-20 h-20 bg-gradient-to-br from-bma-secondary to-yellow-400 rounded-full shadow-lg flex items-center justify-center hover:scale-110 transition-transform active:scale-95"
          >
            <Heart className="w-10 h-10 text-bma-dark" />
          </button>
        </div>
      )}

      {/* Match modal */}
      <AnimatePresence>
        {showMatch && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-6"
            onClick={() => setShowMatch(null)}
          >
            <motion.div
              initial={{ scale: 0.8, y: 50 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.8, y: 50 }}
              className="bg-white rounded-3xl p-6 max-w-sm w-full text-center"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="relative mb-4">
                <Sparkles className="w-16 h-16 text-bma-secondary mx-auto animate-pulse" />
              </div>

              <h2 className="text-2xl font-bold text-bma-dark mb-2">
                ¡Es un Match! 🎉
              </h2>

              <p className="text-gray-600 mb-4">
                Tú y <strong>{showMatch.fullName}</strong> quieren conectar.
              </p>

              <div className="flex justify-center gap-3 mb-4">
                <img
                  src="https://api.dicebear.com/7.x/avataaars/svg?seed=You"
                  alt="Tú"
                  className="w-20 h-20 rounded-full border-4 border-bma-secondary"
                />
                <img
                  src={showMatch.photoUrl}
                  alt={showMatch.fullName}
                  className="w-20 h-20 rounded-full border-4 border-bma-secondary"
                />
              </div>

              <button
                className="w-full btn-bma-secondary flex items-center justify-center gap-2"
                onClick={() => setShowMatch(null)}
              >
                <MessageCircle className="w-5 h-5" />
                Enviar mensaje
              </button>

              <button
                onClick={() => setShowMatch(null)}
                className="mt-3 text-gray-500 text-sm"
              >
                Seguir explorando
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
