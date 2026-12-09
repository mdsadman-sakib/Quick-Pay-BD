'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { getUser, clearAuth } from '@/components/lib/auth';
import { api } from '@/components/lib/api';
import { ShieldAlert, Lock, LogOut } from 'lucide-react';

import {
  MIN_SEND_AMOUNT,
  InsufficientBalanceDialog,
  SearchModal,
  PinChangeModal,
  PasswordChangeModal,
  LogoutConfirmModal,
  ProfileModal,
  HomeHeader,
  QuickActions,
  AllServices,
  MobileBanking,
  RecentActivity,
  PromoBanner,
  SettingsList,
  BottomNav,
} from '@/components/Home';

import { AddMoneyModal } from '@/components/shared/AddMoneyModal';
import { ServiceModal } from '@/components/shared/ServiceModal';
import { DrivePackModal } from '@/components/shared/DrivePackModal';
import { PayBillModal } from '@/components/shared/PayBillModal';
import { BankingModal } from '@/components/shared/BankingModal';
import { EcommerceModal } from '@/components/shared/EcommerceModal';
import { RechargeModal } from '@/components/shared/RechargeModal';
import { MobileBankingModal } from '@/components/shared/MobileBankingModal';

import { useToast } from '@/components/ui/toast';
import { AccountStatusBanner } from '@/components/users/AccountStatusBanner';
import { RateExchangeModal } from '@/components/users/RateExchangeModal';

import { useAccountStatus } from '@/hooks/useAccountStatus';
import { useUserData } from '@/hooks/useUserData';
import { useRateModal } from '@/hooks/useRateModal';
import { useGiftBox } from '@/hooks/useGiftBox';
import { useRewardPoints } from '@/hooks/useRewardPoints';

import { consumeRateModalPending } from '@/components/lib/appLock';

import GiftBoxClaimModal from '@/components/users/GiftBoxClaimModal';
import NotificationBell from '@/components/NotificationBell';
import LoadingPage from '@/components/shared/LoadingPAge';
import BannerSlider from '@/components/users/BannerSlider/BannerSlider';

export default function UsersHomePage() {
  const router = useRouter();
  const toast = useToast();

  const {
    status: accountStatus,
    reason: accountReason,
    disabled: isAccountDisabled,
    check: checkAccountStatus,
  } = useAccountStatus();

  const {
    wallet,
    setWallet,
    contacts,
    transactions,
    loading,
    setLoading,
    loadAll,
    silentRefresh,
  } = useUserData();

  const {
    box: giftBox,
    claimResult,
    claiming: giftBoxClaiming,
    error: giftBoxError,
    claim: claimGiftBox,
    clearClaimResult,
    reload: reloadGiftBox,
  } = useGiftBox();

  const {
    points: rewardPoints,
    loading: rewardLoading,
    reload: reloadRewardPoints,
  } = useRewardPoints();

  const {
    show: showRateModal,
    open: openRateModal,
    close: closeRateModal,
  } = useRateModal();

  const [showBalance, setShowBalance] = useState(true);

  const [isAddMoneyOpen, setIsAddMoneyOpen] = useState(false);
  const [isServiceModalOpen, setIsServiceModalOpen] = useState(false);
  const [isDrivePackOpen, setIsDrivePackOpen] = useState(false);
  const [isRechargeOpen, setIsRechargeOpen] = useState(false);
  const [isPayBillOpen, setIsPayBillOpen] = useState(false);
  const [isBankingOpen, setIsBankingOpen] = useState(false);
  const [isEcommerceOpen, setIsEcommerceOpen] = useState(false);
  const [isMobileBankingOpen, setIsMobileBankingOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);

  const [isPinChangeOpen, setIsPinChangeOpen] = useState(false);
  const [isPasswordChangeOpen, setIsPasswordChangeOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [isLogoutConfirmOpen, setIsLogoutConfirmOpen] = useState(false);
  const [logoutLoading, setLogoutLoading] = useState(false);

  const [user, setUser] = useState<any>(() => getUser());

  const [showInsufficientDialog, setShowInsufficientDialog] = useState(false);
  const [attemptedService, setAttemptedService] = useState('');
  const [attemptedAmount, setAttemptedAmount] = useState<number | undefined>(undefined);

  const [activeService, setActiveService] = useState('Send Money');
  const [activeProvider, setActiveProvider] = useState('bKash');

  const refreshUserFromStorage = () => {
    const fresh = getUser();
    if (fresh) setUser(fresh);
  };

  const handleOpenProfile = () => {
    if (isAccountDisabled) return;
    refreshUserFromStorage();
    setIsProfileOpen(true);
  };

  useEffect(() => {
    let mounted = true;
    const handlePinUnlocked = () => {
      if (!mounted) return;
      const isPending = consumeRateModalPending();
      if (isPending) openRateModal();
    };
    window.addEventListener('quickpay:pin-unlocked', handlePinUnlocked);
    handlePinUnlocked();
    return () => {
      mounted = false;
      window.removeEventListener('quickpay:pin-unlocked', handlePinUnlocked);
    };
  }, [openRateModal]);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        setLoading(true);
        refreshUserFromStorage();
        const { walletData } = await checkAccountStatus();
        if (!active) return;
        if (walletData) setWallet(walletData);
        await loadAll();
      } catch (error) {
        console.error('Initial data load failed:', error);
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => { active = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const interval = setInterval(() => {
      if (!giftBox) reloadGiftBox?.();
    }, 30000);
    return () => clearInterval(interval);
  }, [giftBox, reloadGiftBox]);

  const handleServiceSuccess = () => {
    silentRefresh();
    reloadRewardPoints();
  };

  const handleGiftBoxClaim = async () => {
    if (isAccountDisabled) return;
    await claimGiftBox();
    silentRefresh();
    reloadRewardPoints();
  };

  const currentBalance = wallet?.availableBalance || 0;

  const hasSufficientBalance = (requiredPaisa: number = MIN_SEND_AMOUNT * 100) => 
    currentBalance >= requiredPaisa;

  const showBalanceError = (serviceName: string, amountPaisa?: number) => {
    setAttemptedService(serviceName);
    setAttemptedAmount(amountPaisa);
    setShowInsufficientDialog(true);
  };

  const handleServiceClick = (serviceId: string, providerId?: string) => {
    if (isAccountDisabled) return; // ✅ ব্লক থাকলে কোনো সার্ভিসে ঢুকতে পারবে না

    const isSendMoney = serviceId === 'Send Money';
    const isMobileBanking = [
      'bKash', 'Nagad', 'Rocket', 'Upay', 'MCash', 'SureCash', 'Tap', 'Self',
    ].includes(serviceId);

    if (isSendMoney || isMobileBanking) {
      if (!hasSufficientBalance(MIN_SEND_AMOUNT * 100)) {
        showBalanceError(serviceId, MIN_SEND_AMOUNT * 100);
        return;
      }
    }

    setActiveService(serviceId);

    if (serviceId === 'Add Money') setIsAddMoneyOpen(true);
    else if (serviceId === 'Drive Pack') setIsDrivePackOpen(true);
    else if (serviceId === 'Recharge') setIsRechargeOpen(true);
    else if (serviceId === 'Pay Bill' || serviceId === 'Akash Bill') setIsPayBillOpen(true);
    else if (serviceId === 'Banking') setIsBankingOpen(true);
    else if (serviceId === 'E-commerce') setIsEcommerceOpen(true);
    else if (isMobileBanking) {
      setActiveProvider(providerId || serviceId);
      setIsMobileBankingOpen(true);
    } else {
      setIsServiceModalOpen(true);
    }
  };

  const handleAddMoneyFromDialog = () => {
    setShowInsufficientDialog(false);
    setIsAddMoneyOpen(true);
  };

  const handleLogout = async () => {
    try {
      setLogoutLoading(true);
      try { await api.post('/auth/logout'); } catch {}
      clearAuth();
      setIsLogoutConfirmOpen(false);
      router.push('/login');
    } finally {
      setLogoutLoading(false);
    }
  };

  const userInitials = (user?.fullName || 'QP')
    .split(' ')
    .map((w: string) => w[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  const displayBalance = currentBalance / 100;

  if (accountStatus === null) {
    return <LoadingPage />;
  }

  return (
    <div className="min-h-[100dvh] bg-[#F4F7FB] flex justify-center overflow-x-clip font-sans relative">
      
      {/* 🚨 FULL SCREEN BLOCK OVERLAY (যদি অ্যাকাউন্ট ব্লক/সাসপেন্ড হয়) */}
      {isAccountDisabled && (
        <div className="fixed inset-0 z-[100] bg-slate-900/40 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl shadow-2xl max-w-sm w-full p-6 text-center animate-in zoom-in-95 duration-300">
            <div className="w-20 h-20 bg-rose-100 rounded-full flex items-center justify-center mx-auto mb-5 border-[6px] border-rose-50">
              <Lock className="w-10 h-10 text-rose-600" strokeWidth={2.2} />
            </div>
            
            <h2 className="text-[22px] font-black text-slate-900 mb-2">
              {accountStatus === 'BLOCKED' && 'Account Blocked'}
              {accountStatus === 'SUSPENDED' && 'Account Suspended'}
              {accountStatus === 'PENDING' && 'Account Pending'}
            </h2>
            
            <p className="text-[13px] text-slate-500 font-medium leading-relaxed mb-6">
              {accountReason || 'আপনার অ্যাকাউন্টটি সাময়িকভাবে বন্ধ রাখা হয়েছে। কোনো ধরনের লেনদেন বা সার্ভিস ব্যবহার করতে পারবেন না। সহায়তার জন্য সাপোর্টে যোগাযোগ করুন।'}
            </p>

            <div className="bg-slate-50 rounded-xl p-3 mb-6 flex items-start gap-2 text-left">
               <ShieldAlert className="w-4 h-4 text-rose-500 flex-shrink-0 mt-0.5" />
               <p className="text-[11px] text-slate-600 leading-snug font-medium">
                 আপনি বর্তমানে লগইন অবস্থায় আছেন, কিন্তু নিরাপত্তার কারণে সব সার্ভিস ডিজেবল করা হয়েছে।
               </p>
            </div>

            <button
              onClick={handleLogout}
              disabled={logoutLoading}
              className="w-full h-12 rounded-xl text-white font-bold text-[15px] bg-slate-900 hover:bg-slate-800 transition-all active:scale-[0.98] flex items-center justify-center gap-2 shadow-lg shadow-slate-900/20"
            >
              {logoutLoading ? 'Logging out...' : <><LogOut className="w-4 h-4" /> Logout Account</>}
            </button>
          </div>
        </div>
      )}

      {/* Main App Container (সবকিছু ডিজেবল থাকবে যদি isAccountDisabled true হয়) */}
      <div className={`w-full max-w-md bg-[#F4F7FB] min-h-[100dvh] relative overflow-x-clip flex flex-col pb-24 border-x border-slate-200/50 shadow-2xl ${isAccountDisabled ? 'pointer-events-none select-none' : ''}`}>
        
        <RateExchangeModal open={showRateModal} onContinue={closeRateModal} />

        {/* Header Area (Blurred & Disabled) */}
        <div className={isAccountDisabled ? 'opacity-40 grayscale-[50%]' : ''}>
          <HomeHeader
            user={user}
            displayBalance={displayBalance}
            showBalance={showBalance}
            onToggleBalance={() => !isAccountDisabled && setShowBalance(!showBalance)}
            onOpenSearch={() => !isAccountDisabled && setIsSearchOpen(true)}
            onOpenProfile={handleOpenProfile}
            loading={loading}
            rightAction={<NotificationBell />}
            rewardPoints={rewardPoints}
            rewardLoading={rewardLoading}
          />
        </div>

        {/* Content Area with White Cards (Blurred & Disabled) */}
        <div className={`mt-2 space-y-4 ${isAccountDisabled ? 'opacity-40 grayscale-[50%]' : ''}`}>
          
          <div className="px-4">
            <div className="rounded-2xl overflow-hidden shadow-sm border border-slate-200 bg-white">
              <BannerSlider />
            </div>
          </div>

          <div className="px-4">
            <div className="bg-white rounded-2xl shadow-sm border border-slate-200 py-4 px-2">
              <QuickActions onServiceClick={handleServiceClick} />
              <div className="h-px bg-slate-100 mx-4 my-3" />
              <AllServices onServiceClick={handleServiceClick} />
              <div className="h-px bg-slate-100 mx-4 my-3" />
              <MobileBanking onServiceClick={handleServiceClick} />
            </div>
          </div>

          <div className="px-4">
             <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
               <RecentActivity transactions={transactions} />
             </div>
          </div>

          <div className="px-4">
            <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden p-4">
              <PromoBanner
                box={giftBox}
                onClaim={handleGiftBoxClaim}
                loading={giftBoxClaiming}
                error={giftBoxError}
              />
            </div>
          </div>

          <div className="px-4">
            <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
              <SettingsList
                onProfile={handleOpenProfile}
                onPinChange={() => !isAccountDisabled && setIsPinChangeOpen(true)}
                onPasswordChange={() => !isAccountDisabled && setIsPasswordChangeOpen(true)}
                onLogout={() => setIsLogoutConfirmOpen(true)}
              />
            </div>
          </div>
        </div>

        {/* Bottom Navigation (Blurred & Disabled) */}
        <div className={`fixed bottom-0 w-full max-w-md z-40 bg-white border-t border-slate-200 shadow-[0_-4px_20px_-10px_rgba(0,0,0,0.05)] ${isAccountDisabled ? 'opacity-40 grayscale-[50%]' : ''}`}>
          <BottomNav onProfileClick={handleOpenProfile} />
        </div>

        {/* ── Modals ── */}
        <GiftBoxClaimModal result={claimResult} onClose={clearClaimResult} />

        <InsufficientBalanceDialog
          open={showInsufficientDialog}
          onClose={() => setShowInsufficientDialog(false)}
          onAddMoney={handleAddMoneyFromDialog}
          currentBalance={currentBalance}
          attemptedAmount={attemptedAmount}
          serviceName={attemptedService}
        />

        <SearchModal
          open={isSearchOpen}
          onClose={() => setIsSearchOpen(false)}
          contacts={contacts}
          onSelect={() => {
            setIsSearchOpen(false);
            setActiveService('Send Money');
            setIsServiceModalOpen(true);
          }}
        />

        <AddMoneyModal
          isOpen={isAddMoneyOpen}
          onClose={() => setIsAddMoneyOpen(false)}
          onSuccess={handleServiceSuccess}
          contacts={contacts}
        />

        <ServiceModal
          isOpen={isServiceModalOpen}
          onClose={() => setIsServiceModalOpen(false)}
          onSuccess={handleServiceSuccess}
          serviceName={activeService}
        />

        <DrivePackModal
          isOpen={isDrivePackOpen}
          onClose={() => setIsDrivePackOpen(false)}
          onSuccess={handleServiceSuccess}
        />

        <PayBillModal
          isOpen={isPayBillOpen}
          onClose={() => setIsPayBillOpen(false)}
          onSuccess={handleServiceSuccess}
        />

        <BankingModal
          isOpen={isBankingOpen}
          onClose={() => setIsBankingOpen(false)}
          onSuccess={handleServiceSuccess}
        />

        <EcommerceModal
          isOpen={isEcommerceOpen}
          onClose={() => setIsEcommerceOpen(false)}
        />

        <RechargeModal
          isOpen={isRechargeOpen}
          onClose={() => setIsRechargeOpen(false)}
          onSuccess={handleServiceSuccess}
          contacts={contacts}
        />

        <MobileBankingModal
          isOpen={isMobileBankingOpen}
          onClose={() => setIsMobileBankingOpen(false)}
          onSuccess={handleServiceSuccess}
          providerName={activeProvider}
          contacts={contacts}
        />

        <PinChangeModal
          isOpen={isPinChangeOpen}
          onClose={() => setIsPinChangeOpen(false)}
        />

        <PasswordChangeModal
          isOpen={isPasswordChangeOpen}
          onClose={() => setIsPasswordChangeOpen(false)}
        />

        <LogoutConfirmModal
          isOpen={isLogoutConfirmOpen}
          onClose={() => setIsLogoutConfirmOpen(false)}
          onConfirm={handleLogout}
          loading={logoutLoading}
        />

        <ProfileModal
          isOpen={isProfileOpen}
          onClose={() => setIsProfileOpen(false)}
          user={user}
          userInitials={userInitials}
          onUpdated={(newUser) => setUser((prev: any) => ({ ...prev, ...newUser }))}
        />
      </div>
    </div>
  );
}