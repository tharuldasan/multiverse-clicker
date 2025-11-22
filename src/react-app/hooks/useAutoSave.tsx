import { useEffect } from "react";

export function useAutoSave(callback: () => void, delay: number = 10000) {
  useEffect(() => {
    const timer = setInterval(() => {
      callback();
    }, delay);

    return () => clearInterval(timer);
  }, [callback, delay]);
}
