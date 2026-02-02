'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  User, Briefcase, Heart, Camera, ChevronRight,
  Linkedin, CheckCircle, Sparkles
} from 'lucide-react';
import { useRouter } from 'next/navigation';

const SPECIALTIES = [
  'Derecho Corporativo',
  'Derecho Laboral',
  'Propiedad Intelectual',
  'Derecho Fiscal',
  'Litigio Civil',
  'Litigio Penal',
  'Derecho Inmobiliario',
  'Derecho Ambiental',
  'Compliance',
  'Arbitraje',
  'Derecho Digital',
  'M&A',
];

const LOOKING_FOR = [
  'Clientes potenciales',
  'Socios estratégicos',
  'Oportunidades laborales',
  'Intercambio de conocimiento',
  'Networking general',
  'Proveedores de servicios',
];

type Step = 'basics' | 'specialties' | 'networking' | 'photo' | 'complete';

export default function OnboardingPage() {
  const router = useRouter();
  const [step, setStep] = useState<Step>('basics');
  const [isLoading, setIsLoading] = useState(false);

  const [formData, setFormData] = useState({
    fullName: '',
    company: '',
    position: '',
    linkedinUrl: '',
    specialties: [] as string[],
    lookingFor: [] as string[],
    photoUrl: '',
  });

  const progress = {
    basics: 25,
    specialties: 50,
    networking: 75,
    photo: 90,
    complete: 100,
  };

  const toggleArrayItem = (array: string[], item: string) => {
    return array.includes(item)
      ? array.filter(i => i !== item)
      : [...array, item];
  };

  const handleSubmit = async () => {
    setIsLoading(true);
    try {
      const res = await fetch('/api/users/profile', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...formData,
          isOnboardingComplete: true,
        }),
      });

      if (res.ok) {
        setStep('complete');
        setTimeout(() => router.push('/agenda'), 2000);
      }
    } catch (error) {
      console.error('Error saving profile:', error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-bma-dark via-bma-primary to-bma-accent">
      {/* Progress Bar */}
      <div className="fixed top-0 left-0 right-0 z-50 safe-top">
        <div className="h-1 bg-white/20">
          <motion.div
            className="h-full bg-bma-secondary"
            initial={{ width: 0 }}
            animate={{ width: `${progress[step]}%` }}
            transition={{ duration: 0.5 }}
          />
        </div>
        <div className="px-6 py-4 flex items-center justify-between">
          <span className="text-white/70 text-sm">
            Perfil {progress[step]}% completo
          </span>
          <span className="text-bma-secondary font-semibold">
            +{progress[step]} puntos
          </span>
        </div>
      </div>

      {/* Content */}
      <div className="pt-24 px-6 pb-8">
        <AnimatePresence mode="wait">
          {/* Step 1: Datos básicos */}
          {step === 'basics' && (
            <motion.div
              key="basics"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="space-y-6"
            >
              <div>
                <User className="w-12 h-12 text-bma-secondary mb-4" />
                <h1 className="text-3xl font-bold text-white mb-2">
                  Cuéntanos de ti
                </h1>
                <p className="text-blue-100">
                  Esta información te ayudará a conectar con los abogados correctos.
                </p>
              </div>

              <div className="space-y-4">
                <input
                  type="text"
                  placeholder="Nombre completo"
                  value={formData.fullName}
                  onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                  className="input-bma bg-white/90"
                />
                <input
                  type="text"
                  placeholder="Empresa / Despacho"
                  value={formData.company}
                  onChange={(e) => setFormData({ ...formData, company: e.target.value })}
                  className="input-bma bg-white/90"
                />
                <input
                  type="text"
                  placeholder="Cargo / Posición"
                  value={formData.position}
                  onChange={(e) => setFormData({ ...formData, position: e.target.value })}
                  className="input-bma bg-white/90"
                />

                <div className="relative">
                  <Linkedin className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-[#0077B5]" />
                  <input
                    type="url"
                    placeholder="linkedin.com/in/tu-perfil (opcional)"
                    value={formData.linkedinUrl}
                    onChange={(e) => setFormData({ ...formData, linkedinUrl: e.target.value })}
                    className="input-bma bg-white/90 pl-12"
                  />
                </div>
              </div>

              <button
                onClick={() => setStep('specialties')}
                disabled={!formData.fullName}
                className="w-full btn-bma-secondary flex items-center justify-center gap-2 disabled:opacity-50"
              >
                Continuar
                <ChevronRight className="w-5 h-5" />
              </button>
            </motion.div>
          )}

          {/* Step 2: Especialidades */}
          {step === 'specialties' && (
            <motion.div
              key="specialties"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="space-y-6"
            >
              <div>
                <Briefcase className="w-12 h-12 text-bma-secondary mb-4" />
                <h1 className="text-3xl font-bold text-white mb-2">
                  Tus especialidades
                </h1>
                <p className="text-blue-100">
                  Selecciona hasta 5 áreas de práctica.
                </p>
              </div>

              <div className="flex flex-wrap gap-2">
                {SPECIALTIES.map((specialty) => (
                  <button
                    key={specialty}
                    onClick={() => {
                      if (formData.specialties.length < 5 || formData.specialties.includes(specialty)) {
                        setFormData({
                          ...formData,
                          specialties: toggleArrayItem(formData.specialties, specialty),
                        });
                      }
                    }}
                    className={`px-4 py-2 rounded-full text-sm font-medium transition-all ${
                      formData.specialties.includes(specialty)
                        ? 'bg-bma-secondary text-bma-dark'
                        : 'bg-white/20 text-white hover:bg-white/30'
                    }`}
                  >
                    {specialty}
                    {formData.specialties.includes(specialty) && (
                      <CheckCircle className="inline w-4 h-4 ml-1" />
                    )}
                  </button>
                ))}
              </div>

              <div className="text-sm text-blue-100">
                {formData.specialties.length}/5 seleccionadas
              </div>

              <button
                onClick={() => setStep('networking')}
                disabled={formData.specialties.length === 0}
                className="w-full btn-bma-secondary flex items-center justify-center gap-2 disabled:opacity-50"
              >
                Continuar
                <ChevronRight className="w-5 h-5" />
              </button>
            </motion.div>
          )}

          {/* Step 3: Objetivos de networking */}
          {step === 'networking' && (
            <motion.div
              key="networking"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="space-y-6"
            >
              <div>
                <Heart className="w-12 h-12 text-bma-secondary mb-4" />
                <h1 className="text-3xl font-bold text-white mb-2">
                  ¿Qué buscas?
                </h1>
                <p className="text-blue-100">
                  Esto nos ayuda a sugerirte matches más relevantes.
                </p>
              </div>

              <div className="space-y-3">
                {LOOKING_FOR.map((item) => (
                  <button
                    key={item}
                    onClick={() => setFormData({
                      ...formData,
                      lookingFor: toggleArrayItem(formData.lookingFor, item),
                    })}
                    className={`w-full p-4 rounded-xl text-left transition-all ${
                      formData.lookingFor.includes(item)
                        ? 'bg-bma-secondary text-bma-dark'
                        : 'bg-white/20 text-white hover:bg-white/30'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span>{item}</span>
                      {formData.lookingFor.includes(item) && (
                        <CheckCircle className="w-5 h-5" />
                      )}
                    </div>
                  </button>
                ))}
              </div>

              <button
                onClick={() => setStep('photo')}
                className="w-full btn-bma-secondary flex items-center justify-center gap-2"
              >
                Continuar
                <ChevronRight className="w-5 h-5" />
              </button>
            </motion.div>
          )}

          {/* Step 4: Foto */}
          {step === 'photo' && (
            <motion.div
              key="photo"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="space-y-6"
            >
              <div>
                <Camera className="w-12 h-12 text-bma-secondary mb-4" />
                <h1 className="text-3xl font-bold text-white mb-2">
                  Tu foto de perfil
                </h1>
                <p className="text-blue-100">
                  Los perfiles con foto reciben 3x más conexiones.
                </p>
              </div>

              <div className="flex flex-col items-center gap-4">
                <div className="w-32 h-32 rounded-full bg-white/20 flex items-center justify-center overflow-hidden">
                  {formData.photoUrl ? (
                    <img
                      src={formData.photoUrl}
                      alt="Preview"
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <User className="w-16 h-16 text-white/50" />
                  )}
                </div>

                <input
                  type="url"
                  placeholder="URL de tu foto (o déjalo vacío por ahora)"
                  value={formData.photoUrl}
                  onChange={(e) => setFormData({ ...formData, photoUrl: e.target.value })}
                  className="input-bma bg-white/90 text-center"
                />

                <p className="text-sm text-blue-100">
                  Puedes agregar tu foto después en configuración
                </p>
              </div>

              <button
                onClick={handleSubmit}
                disabled={isLoading}
                className="w-full btn-bma-secondary flex items-center justify-center gap-2"
              >
                {isLoading ? (
                  'Guardando...'
                ) : (
                  <>
                    Completar perfil
                    <Sparkles className="w-5 h-5" />
                  </>
                )}
              </button>
            </motion.div>
          )}

          {/* Step 5: Completado */}
          {step === 'complete' && (
            <motion.div
              key="complete"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="flex flex-col items-center justify-center min-h-[60vh] text-center"
            >
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ type: 'spring', duration: 0.6 }}
                className="w-24 h-24 rounded-full bg-green-500/20 flex items-center justify-center mb-6"
              >
                <CheckCircle className="w-12 h-12 text-green-400" />
              </motion.div>

              <h1 className="text-3xl font-bold text-white mb-2">
                ¡Perfil completo!
              </h1>
              <p className="text-blue-100 mb-4">
                Ya puedes explorar la agenda y hacer networking.
              </p>

              <div className="glass rounded-xl p-4 inline-flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-bma-secondary" />
                <span className="text-white font-semibold">+100 puntos de engagement</span>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
