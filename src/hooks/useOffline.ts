'use client';

import { useState, useEffect, useCallback } from 'react';

interface OfflineData {
  schedule: string[];
  lastSync: string | null;
}

const STORAGE_KEY = 'bma_offline_data';

export function useOffline() {
  const [isOnline, setIsOnline] = useState(true);
  const [offlineData, setOfflineData] = useState<OfflineData>({
    schedule: [],
    lastSync: null,
  });

  // Detectar estado de conexión
  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    // Estado inicial
    setIsOnline(navigator.onLine);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    // Cargar datos guardados
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      setOfflineData(JSON.parse(saved));
    }

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  // Guardar datos para uso offline
  const saveOfflineData = useCallback((data: Partial<OfflineData>) => {
    const newData = {
      ...offlineData,
      ...data,
      lastSync: new Date().toISOString(),
    };
    setOfflineData(newData);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(newData));
  }, [offlineData]);

  // Sincronizar cuando vuelva la conexión
  const syncWhenOnline = useCallback(async (syncFn: () => Promise<void>) => {
    if (isOnline) {
      try {
        await syncFn();
        console.log('✅ Sincronización completada');
      } catch (error) {
        console.error('❌ Error de sincronización:', error);
      }
    }
  }, [isOnline]);

  return {
    isOnline,
    offlineData,
    saveOfflineData,
    syncWhenOnline,
  };
}

// Hook para agenda con soporte offline
export function useScheduleOffline() {
  const { isOnline, saveOfflineData } = useOffline();
  const [schedule, setSchedule] = useState<string[]>([]);
  const [pendingActions, setPendingActions] = useState<Array<{
    action: 'add' | 'remove';
    sessionId: string;
    timestamp: number;
  }>>([]);

  // Cargar agenda de localStorage
  useEffect(() => {
    const saved = localStorage.getItem('bma_schedule');
    if (saved) {
      setSchedule(JSON.parse(saved));
    }

    const pending = localStorage.getItem('bma_pending_actions');
    if (pending) {
      setPendingActions(JSON.parse(pending));
    }
  }, []);

  // Sincronizar acciones pendientes cuando haya conexión
  useEffect(() => {
    if (isOnline && pendingActions.length > 0) {
      const syncPending = async () => {
        for (const action of pendingActions) {
          try {
            await fetch('/api/agenda/schedule', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                sessionId: action.sessionId,
                action: action.action,
              }),
            });
          } catch (error) {
            console.error('Error syncing action:', error);
          }
        }

        // Limpiar acciones pendientes
        setPendingActions([]);
        localStorage.removeItem('bma_pending_actions');
      };

      syncPending();
    }
  }, [isOnline, pendingActions]);

  const toggleSession = (sessionId: string) => {
    const isAdded = schedule.includes(sessionId);
    const action: 'add' | 'remove' = isAdded ? 'remove' : 'add';

    // Actualizar estado local inmediatamente
    const newSchedule = isAdded
      ? schedule.filter(id => id !== sessionId)
      : [...schedule, sessionId];

    setSchedule(newSchedule);
    localStorage.setItem('bma_schedule', JSON.stringify(newSchedule));

    if (isOnline) {
      // Enviar al servidor
      fetch('/api/agenda/schedule', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sessionId, action }),
      }).catch(console.error);
    } else {
      // Guardar para sincronizar después
      const newPending = [
        ...pendingActions,
        { action, sessionId, timestamp: Date.now() },
      ];
      setPendingActions(newPending);
      localStorage.setItem('bma_pending_actions', JSON.stringify(newPending));
    }
  };

  return {
    schedule,
    toggleSession,
    isOnline,
    hasPendingSync: pendingActions.length > 0,
  };
}
