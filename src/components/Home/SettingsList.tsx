'use client';

// ═══════════════════════════════════════════════════════
// SETTINGS ICONS — Clean Company-App Style
// ═══════════════════════════════════════════════════════
const ProfileIcon = ({ className }: { className?: string }) => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 128 128" fill="none" className={className}>
    <defs><linearGradient id="profile-bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#FB7185" /><stop offset="1" stopColor="#BE123C" /></linearGradient></defs>
    <rect width="128" height="128" rx="30" fill="url(#profile-bg)" />
    <circle cx="64" cy="50" r="16" fill="#FFFFFF" />
    <path d="M32 100c0-17.7 14.3-28 32-28s32 10.3 32 28" fill="#FFFFFF" />
  </svg>
);

const PinIcon = ({ className }: { className?: string }) => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 128 128" fill="none" className={className}>
    <defs><linearGradient id="pin-bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#FBBF24" /><stop offset="1" stopColor="#D97706" /></linearGradient></defs>
    <rect width="128" height="128" rx="30" fill="url(#pin-bg)" />
    <rect x="34" y="44" width="60" height="40" rx="8" fill="#FFFFFF" />
    <circle cx="50" cy="60" r="4" fill="#D97706" />
    <circle cx="64" cy="60" r="4" fill="#D97706" />
    <circle cx="78" cy="60" r="4" fill="#D97706" />
    <rect x="46" y="70" width="36" height="4" rx="2" fill="#D97706" fillOpacity="0.5" />
  </svg>
);

const PasswordIcon = ({ className }: { className?: string }) => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 128 128" fill="none" className={className}>
    <defs><linearGradient id="pass-bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#818CF8" /><stop offset="1" stopColor="#4338CA" /></linearGradient></defs>
    <rect width="128" height="128" rx="30" fill="url(#pass-bg)" />
    <rect x="40" y="58" width="48" height="36" rx="6" fill="#FFFFFF" />
    <path d="M48 58V48a16 16 0 0 1 32 0v10" stroke="#FFFFFF" strokeWidth="6" fill="none" strokeLinecap="round" />
    <circle cx="64" cy="72" r="5" fill="#4338CA" />
    <rect x="62" y="76" width="4" height="8" rx="2" fill="#4338CA" />
  </svg>
);

const LogoutIcon = ({ className }: { className?: string }) => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 128 128" fill="none" className={className}>
    <defs><linearGradient id="logout-bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#F87171" /><stop offset="1" stopColor="#B91C1C" /></linearGradient></defs>
    <rect width="128" height="128" rx="30" fill="url(#logout-bg)" />
    <path d="M58 34H44c-4.4 0-8 3.6-8 8v44c0 4.4 3.6 8 8 8h14" stroke="#FFFFFF" strokeWidth="7" fill="none" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M82 46l18 18-18 18" stroke="#FFFFFF" strokeWidth="7" fill="none" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M100 64H56" stroke="#FFFFFF" strokeWidth="7" strokeLinecap="round" />
  </svg>
);

export function SettingsList({ onProfile, onPinChange, onPasswordChange, onLogout }: {
  onProfile: () => void; onPinChange: () => void; onPasswordChange: () => void; onLogout: () => void;
}) {
  const items = [
    { Icon: ProfileIcon,  label: 'Profile',         action: onProfile },
    { Icon: PinIcon,      label: 'Change PIN',      action: onPinChange },
    { Icon: PasswordIcon, label: 'Change Password', action: onPasswordChange },
    { Icon: LogoutIcon,   label: 'Logout',          action: onLogout },
  ];

  return (
    <div className="px-4 mt-5">
      <h2 className="text-[15px] font-bold text-slate-900 mb-3">Settings</h2>
      <div className="bg-white rounded-2xl shadow-sm border border-slate-100 px-3 py-4">
        <div className="flex items-start justify-around gap-1">
          {items.map((item) => (
            <button
              key={item.label}
              onClick={item.action}
              aria-label={item.label}
              className="flex flex-col items-center gap-1.5 flex-1 group active:scale-90 transition-transform"
            >
              <div className="w-12 h-12 rounded-[14px] overflow-hidden ring-1 ring-black/[0.04] shadow-[0_2px_8px_-2px_rgba(0,0,0,0.12)]">
                <item.Icon className="w-full h-full" />
              </div>
              <span className="text-[10px] font-semibold text-slate-600 text-center leading-tight tracking-tight">
                {item.label}
              </span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}