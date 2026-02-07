type FlagProps = {
  className?: string;
};

export function GeorgianFlag({ className }: FlagProps) {
  return (
    <svg
      viewBox="0 0 32 24"
      aria-hidden="true"
      className={className}
      xmlns="http://www.w3.org/2000/svg"
    >
      <rect width="32" height="24" fill="#ffffff" />
      <rect x="13" width="6" height="24" fill="#e53935" />
      <rect y="9" width="32" height="6" fill="#e53935" />
      <rect x="4" y="3" width="4" height="2" fill="#e53935" />
      <rect x="5" y="2" width="2" height="4" fill="#e53935" />
      <rect x="24" y="3" width="4" height="2" fill="#e53935" />
      <rect x="25" y="2" width="2" height="4" fill="#e53935" />
      <rect x="4" y="19" width="4" height="2" fill="#e53935" />
      <rect x="5" y="18" width="2" height="4" fill="#e53935" />
      <rect x="24" y="19" width="4" height="2" fill="#e53935" />
      <rect x="25" y="18" width="2" height="4" fill="#e53935" />
      <rect width="32" height="24" fill="none" stroke="rgba(0,0,0,0.15)" />
    </svg>
  );
}

export function EnglishFlag({ className }: FlagProps) {
  return (
    <svg
      viewBox="0 0 32 24"
      aria-hidden="true"
      className={className}
      xmlns="http://www.w3.org/2000/svg"
    >
      <rect width="32" height="24" fill="#ffffff" />
      <rect y="0" width="32" height="2.4" fill="#d32f2f" />
      <rect y="4.8" width="32" height="2.4" fill="#d32f2f" />
      <rect y="9.6" width="32" height="2.4" fill="#d32f2f" />
      <rect y="14.4" width="32" height="2.4" fill="#d32f2f" />
      <rect y="19.2" width="32" height="2.4" fill="#d32f2f" />
      <rect width="14" height="11.2" fill="#1e3a8a" />
      <circle cx="2.2" cy="2.2" r="0.55" fill="#ffffff" />
      <circle cx="5.2" cy="2.2" r="0.55" fill="#ffffff" />
      <circle cx="8.2" cy="2.2" r="0.55" fill="#ffffff" />
      <circle cx="11.2" cy="2.2" r="0.55" fill="#ffffff" />
      <circle cx="3.7" cy="4.1" r="0.55" fill="#ffffff" />
      <circle cx="6.7" cy="4.1" r="0.55" fill="#ffffff" />
      <circle cx="9.7" cy="4.1" r="0.55" fill="#ffffff" />
      <circle cx="12.7" cy="4.1" r="0.55" fill="#ffffff" />
      <circle cx="2.2" cy="6" r="0.55" fill="#ffffff" />
      <circle cx="5.2" cy="6" r="0.55" fill="#ffffff" />
      <circle cx="8.2" cy="6" r="0.55" fill="#ffffff" />
      <circle cx="11.2" cy="6" r="0.55" fill="#ffffff" />
      <circle cx="3.7" cy="7.9" r="0.55" fill="#ffffff" />
      <circle cx="6.7" cy="7.9" r="0.55" fill="#ffffff" />
      <circle cx="9.7" cy="7.9" r="0.55" fill="#ffffff" />
      <circle cx="12.7" cy="7.9" r="0.55" fill="#ffffff" />
      <circle cx="2.2" cy="9.8" r="0.55" fill="#ffffff" />
      <circle cx="5.2" cy="9.8" r="0.55" fill="#ffffff" />
      <circle cx="8.2" cy="9.8" r="0.55" fill="#ffffff" />
      <circle cx="11.2" cy="9.8" r="0.55" fill="#ffffff" />
      <rect width="32" height="24" fill="none" stroke="rgba(0,0,0,0.15)" />
    </svg>
  );
}
