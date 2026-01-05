import { useEffect, useState } from "react";

export const RitualBloodRipple = () => {
  const [mounted, setMounted] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => {
      setMounted(false);
    }, 1800); // 1.2s animation + 0.6s buffer

    return () => clearTimeout(timer);
  }, []);

  if (!mounted) return null;

  return (
    <div className="absolute inset-0 pointer-events-none">
      <div className="blood-ripple-wave" />
      <div className="blood-ripple-wave" />
      <div className="blood-ripple-wave" />
    </div>
  );
};
