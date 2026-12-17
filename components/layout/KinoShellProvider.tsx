"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";

export interface ToastMessage {
  id: string;
  title: string;
  description?: string;
}

export interface KinoShellContextValue {
  bagCount: number;
  setBagCount: (count: number) => void;
  isShutterFlashing: boolean;
  triggerShutterFlash: () => void;
  toasts: readonly ToastMessage[];
  pushToast: (toast: Omit<ToastMessage, "id">) => string;
  dismissToast: (id: string) => void;
}

const KinoShellContext = createContext<KinoShellContextValue | null>(null);

const SHUTTER_FLASH_DURATION_MS = 420;
const TOAST_AUTO_DISMISS_MS = 4200;

export interface KinoShellProviderProps {
  children: ReactNode;
  initialBagCount?: number;
  initialToasts?: ToastMessage[];
}

export function KinoShellProvider({
  children,
  initialBagCount = 0,
  initialToasts = [],
}: KinoShellProviderProps) {
  const [bagCount, setBagCount] = useState<number>(initialBagCount);
  const [isShutterFlashing, setIsShutterFlashing] = useState<boolean>(false);
  const [toasts, setToasts] = useState<ToastMessage[]>(initialToasts);

  const flashTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const flashFrameRef = useRef<number | null>(null);
  const toastCounterRef = useRef<number>(0);
  const toastTimersRef = useRef<Map<string, ReturnType<typeof setTimeout>>>(
    new Map()
  );

  const triggerShutterFlash = useCallback(() => {
    if (flashTimerRef.current) {
      clearTimeout(flashTimerRef.current);
      flashTimerRef.current = null;
    }
    if (flashFrameRef.current !== null && typeof cancelAnimationFrame === "function") {
      cancelAnimationFrame(flashFrameRef.current);
      flashFrameRef.current = null;
    }

    setIsShutterFlashing(false);

    const activateFlash = () => {
      setIsShutterFlashing(true);
      flashTimerRef.current = setTimeout(() => {
        setIsShutterFlashing(false);
        flashTimerRef.current = null;
      }, SHUTTER_FLASH_DURATION_MS);
    };

    if (typeof requestAnimationFrame === "function") {
      flashFrameRef.current = requestAnimationFrame(() => {
        flashFrameRef.current = null;
        activateFlash();
      });
    } else {
      activateFlash();
    }
  }, []);

  const dismissToast = useCallback((id: string) => {
    const existingTimer = toastTimersRef.current.get(id);
    if (existingTimer) {
      clearTimeout(existingTimer);
      toastTimersRef.current.delete(id);
    }
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const pushToast = useCallback(
    (toast: Omit<ToastMessage, "id">): string => {
      toastCounterRef.current += 1;
      const id = `kino-toast-${toastCounterRef.current}`;

      setToasts((prev) => [...prev, { id, ...toast }]);

      const timer = setTimeout(() => {
        toastTimersRef.current.delete(id);
        setToasts((prev) => prev.filter((item) => item.id !== id));
      }, TOAST_AUTO_DISMISS_MS);

      toastTimersRef.current.set(id, timer);
      return id;
    },
    []
  );

  useEffect(() => {
    const handleShutterEvent = () => {
      triggerShutterFlash();
    };

    const handleBagCountEvent = (event: Event) => {
      const customEvent = event as CustomEvent<{ count?: number }>;
      if (typeof customEvent.detail?.count === "number") {
        setBagCount(Math.max(0, customEvent.detail.count));
      }
    };

    const handleToastEvent = (event: Event) => {
      const customEvent = event as CustomEvent<Omit<ToastMessage, "id">>;
      if (customEvent.detail?.title) {
        pushToast(customEvent.detail);
      }
    };

    window.addEventListener("kino:shutter-flash", handleShutterEvent);
    window.addEventListener("kino:bag-count", handleBagCountEvent);
    window.addEventListener("kino:toast", handleToastEvent);

    const toastTimers = toastTimersRef.current;

    return () => {
      window.removeEventListener("kino:shutter-flash", handleShutterEvent);
      window.removeEventListener("kino:bag-count", handleBagCountEvent);
      window.removeEventListener("kino:toast", handleToastEvent);

      if (flashTimerRef.current) {
        clearTimeout(flashTimerRef.current);
      }
      if (flashFrameRef.current !== null && typeof cancelAnimationFrame === "function") {
        cancelAnimationFrame(flashFrameRef.current);
      }
      for (const timer of toastTimers.values()) {
        clearTimeout(timer);
      }
      toastTimers.clear();
    };
  }, [pushToast, triggerShutterFlash]);

  const value = useMemo<KinoShellContextValue>(
    () => ({
      bagCount,
      setBagCount,
      isShutterFlashing,
      triggerShutterFlash,
      toasts,
      pushToast,
      dismissToast,
    }),
    [
      bagCount,
      isShutterFlashing,
      triggerShutterFlash,
      toasts,
      pushToast,
      dismissToast,
    ]
  );

  return (
    <KinoShellContext.Provider value={value}>
      {children}
    </KinoShellContext.Provider>
  );
}

export function useKinoShell(): KinoShellContextValue {
  const context = useContext(KinoShellContext);
  if (!context) {
    throw new Error("useKinoShell must be used inside a KinoShellProvider.");
  }
  return context;
}

export function useShutterFlash(): {
  isShutterFlashing: boolean;
  triggerShutterFlash: () => void;
} {
  const { isShutterFlashing, triggerShutterFlash } = useKinoShell();
  return { isShutterFlashing, triggerShutterFlash };
}
