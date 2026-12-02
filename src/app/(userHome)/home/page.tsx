
'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { getAdmin } from '@/components/lib/auth';
import { api } from '@/components/lib/api';
import { ShieldAlert } from 'lucide-react';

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

  // ==========================================
  // RATE MODAL
  // ==========================================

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

  const [showInsufficientDialog, setShowInsufficientDialog] = useState(false);
  const [attemptedService, setAttemptedService] = useState('');
  const [attemptedAmount, setAttemptedAmount] = useState<number | undefined>(
    undefined
  );

  const [activeService, setActiveService] = useState('Send Money');
  const [activeProvider, setActiveProvider] = useState('bKash');

  const user = getAdmin();

  // ==========================================
  // PIN UNLOCK -> RATE MODAL
  // ==========================================

  useEffect(() => {
    let mounted = true;

    const handlePinUnlocked = () => {
      if (!mounted) return;

      const isPending = consumeRateModalPending();

      console.log('[Rate Modal] PIN unlock event received');
      console.log('[Rate Modal] Pending:', isPending);

      if (isPending) {
        openRateModal();
      }
    };

    window.addEventListener(
      'quickpay:pin-unlocked',
      handlePinUnlocked
    );

    // Home page mount হওয়ার সময় pending flag check
    handlePinUnlocked();

    return () => {
      mounted = false;

      window.removeEventListener(
        'quickpay:pin-unlocked',
        handlePinUnlocked
      );
    };
  }, [openRateModal]);

  // ==========================================
  // INITIAL DATA LOAD
  // ==========================================

  useEffect(() => {
    let active = true;

    (async () => {
      try {
        setLoading(true);

        const { walletData } = await checkAccountStatus();

        if (!active) return;

        if (walletData) {
          setWallet(walletData);
        }

        await loadAll();
      } catch (error) {
        console.error('Initial data load failed:', error);
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    })();

    return () => {
      active = false;
    };

    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ==========================================
  // GIFT BOX DEBUG
  // ==========================================

  useEffect(() => {
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('🎁 Gift Box State:');
    console.log('   box:', giftBox);
    console.log('   status:', giftBox?.status);
    console.log('   bonusAmount:', giftBox?.bonusAmount);
    console.log('   error:', giftBoxError);
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━');
  }, [giftBox, giftBoxError]);

  // ==========================================
  // GIFT BOX AUTO REFRESH
  // ==========================================

  useEffect(() => {
    const interval = setInterval(() => {
      if (!giftBox) {
        reloadGiftBox?.();
      }
    }, 30000);

    return () => clearInterval(interval);
  }, [giftBox, reloadGiftBox]);

  // ==========================================
  // SERVICE SUCCESS
  // ==========================================

  const handleServiceSuccess = () => {
    silentRefresh();
    reloadRewardPoints();
  };

  // ==========================================
  // GIFT BOX CLAIM
  // ==========================================

  const handleGiftBoxClaim = async () => {
    if (isAccountDisabled) {
      showDisabledToast();
      return;
    }

    await claimGiftBox();
    silentRefresh();
    reloadRewardPoints();
  };

  const currentBalance = wallet?.availableBalance || 0;

  const hasSufficientBalance = (
    requiredPaisa: number = MIN_SEND_AMOUNT * 100
  ) => currentBalance >= requiredPaisa;

  // ==========================================
  // INSUFFICIENT BALANCE
  // ==========================================

  const showBalanceError = (
    serviceName: string,
    amountPaisa?: number
  ) => {
    setAttemptedService(serviceName);
    setAttemptedAmount(amountPaisa);
    setShowInsufficientDialog(true);
  };

  // ==========================================
  // ACCOUNT DISABLED MESSAGE
  // ==========================================

  const showDisabledToast = () => {
    const msg =
      accountStatus === 'BLOCKED'
        ? 'আপনার অ্যাকাউন্ট ব্লক করা হয়েছে। কোনো লেনদেন করতে পারবেন না।'
        : accountStatus === 'SUSPENDED'
        ? 'আপনার অ্যাকাউন্ট সাসপেন্ড করা হয়েছে। কোনো লেনদেন করতে পারবেন না।'
        : 'আপনার অ্যাকাউন্ট এখনো অনুমোদিত হয়নি।';

    toast.show('Account Disabled', msg, 'error');
  };

  // ==========================================
  // SERVICE CLICK
  // ==========================================

  const handleServiceClick = (
    serviceId: string,
    providerId?: string
  ) => {
    if (isAccountDisabled) {
      showDisabledToast();
      return;
    }

    const isSendMoney = serviceId === 'Send Money';

    const isMobileBanking = [
      'bKash',
      'Nagad',
      'Rocket',
      'Upay',
      'MCash',
      'SureCash',
      'Tap',
      'Self',
    ].includes(serviceId);

    if (isSendMoney || isMobileBanking) {
      if (!hasSufficientBalance(MIN_SEND_AMOUNT * 100)) {
        showBalanceError(serviceId, MIN_SEND_AMOUNT * 100);
        return;
      }
    }

    setActiveService(serviceId);

    if (serviceId === 'Add Money') {
      setIsAddMoneyOpen(true);
    } else if (serviceId === 'Drive Pack') {
      setIsDrivePackOpen(true);
    } else if (serviceId === 'Recharge') {
      setIsRechargeOpen(true);
    } else if (
      serviceId === 'Pay Bill' ||
      serviceId === 'Akash Bill'
    ) {
      setIsPayBillOpen(true);
    } else if (serviceId === 'Banking') {
      setIsBankingOpen(true);
    } else if (serviceId === 'E-commerce') {
      setIsEcommerceOpen(true);
    } else if (isMobileBanking) {
      setActiveProvider(providerId || serviceId);
      setIsMobileBankingOpen(true);
    } else {
      setIsServiceModalOpen(true);
    }
  };

  // ==========================================
  // ADD MONEY FROM DIALOG
  // ==========================================

  const handleAddMoneyFromDialog = () => {
    setShowInsufficientDialog(false);
    setIsAddMoneyOpen(true);
  };

  // ==========================================
  // LOGOUT
  // ==========================================

  const handleLogout = async () => {
    try {
      setLogoutLoading(true);

      try {
        await api.post('/auth/logout');
      } catch {}

      if (typeof window !== 'undefined') {
        localStorage.removeItem('token');
        localStorage.removeItem('admin');
        localStorage.removeItem('user');
      }

      setIsLogoutConfirmOpen(false);
      router.push('/login');
    } finally {
      setLogoutLoading(false);
    }
  };

  // ==========================================
  // USER INFO
  // ==========================================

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
    <div className="min-h-[100dvh] bg-slate-50 flex justify-center overflow-x-clip">

      <div className="w-full max-w-md bg-slate-50 min-h-[100dvh] shadow-2xl relative overflow-x-clip flex flex-col pb-24">

        {/* RATE EXCHANGE MODAL */}
        <RateExchangeModal
          open={showRateModal}
          onContinue={closeRateModal}
        />

        {/* ACCOUNT STATUS */}
        {isAccountDisabled && (
          <AccountStatusBanner
            status={
              accountStatus as 'BLOCKED' | 'SUSPENDED' | 'PENDING'
            }
            reason={accountReason}
            onLogout={handleLogout}
          />
        )}

        {/* HOME HEADER */}
        <div
          className={
            isAccountDisabled
              ? 'pointer-events-none opacity-60'
              : ''
          }
        >
          <HomeHeader
            user={user}
            displayBalance={displayBalance}
            showBalance={showBalance}
            onToggleBalance={() =>
              !isAccountDisabled &&
              setShowBalance(!showBalance)
            }
            onOpenSearch={() =>
              !isAccountDisabled &&
              setIsSearchOpen(true)
            }
            onOpenProfile={() =>
              !isAccountDisabled &&
              setIsProfileOpen(true)
            }
            loading={loading}
            rightAction={<NotificationBell />}
            rewardPoints={rewardPoints}
            rewardLoading={rewardLoading}
          />
        </div>

        {/* SERVICES */}
        <div
          className={
            isAccountDisabled
              ? 'relative opacity-50 grayscale-[40%] select-none'
              : ''
          }
        >
          <QuickActions onServiceClick={handleServiceClick} />
          <AllServices onServiceClick={handleServiceClick} />
          <MobileBanking onServiceClick={handleServiceClick} />
        </div>

        <RecentActivity transactions={transactions} />

        {/* PROMO */}
        <div
          className={
            isAccountDisabled
              ? 'pointer-events-none opacity-50 grayscale-[40%]'
              : ''
          }
        >
          <PromoBanner
            box={giftBox}
            onClaim={handleGiftBoxClaim}
            loading={giftBoxClaiming}
            error={giftBoxError}
          />
        </div>

        {/* SETTINGS */}
        <div className={isAccountDisabled ? 'opacity-50' : ''}>
          <SettingsList
            onProfile={() =>
              !isAccountDisabled &&
              setIsProfileOpen(true)
            }
            onPinChange={() =>
              !isAccountDisabled &&
              setIsPinChangeOpen(true)
            }
            onPasswordChange={() =>
              !isAccountDisabled &&
              setIsPasswordChangeOpen(true)
            }
            onLogout={() => setIsLogoutConfirmOpen(true)}
          />
        </div>

        {/* BOTTOM NAV */}
        <div
          className={
            isAccountDisabled
              ? 'opacity-50 pointer-events-none'
              : ''
          }
        >
          <BottomNav
            onProfileClick={() =>
              !isAccountDisabled &&
              setIsProfileOpen(true)
            }
          />
        </div>

        {/* DISABLED ACCOUNT NOTICE */}
        {isAccountDisabled && (
          <div className="fixed bottom-0 left-0 right-0 z-30 flex justify-center pointer-events-none">
            <div className="w-full max-w-md px-3 pb-3">
              <div className="rounded-xl bg-slate-900/95 backdrop-blur-md border border-rose-500/30 shadow-2xl p-3 flex items-start gap-2.5">
                <ShieldAlert className="w-4 h-4 text-rose-400 flex-shrink-0 mt-0.5" />

                <div className="min-w-0 flex-1">
                  <p className="text-xs font-bold text-white leading-tight">
                    {accountStatus === 'BLOCKED' && 'Account Blocked'}
                    {accountStatus === 'SUSPENDED' && 'Account Suspended'}
                    {accountStatus === 'PENDING' && 'Account Pending Review'}
                  </p>

                  <p className="text-[10px] text-slate-300 mt-0.5 leading-relaxed">
                    সার্ভিসগুলো বন্ধ আছে। সহায়তার জন্য সাপোর্টে যোগাযোগ করুন।
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* GIFT BOX MODAL */}
        <GiftBoxClaimModal
          result={claimResult}
          onClose={clearClaimResult}
        />

        {/* INSUFFICIENT BALANCE */}
        <InsufficientBalanceDialog
          open={showInsufficientDialog}
          onClose={() => setShowInsufficientDialog(false)}
          onAddMoney={handleAddMoneyFromDialog}
          currentBalance={currentBalance}
          attemptedAmount={attemptedAmount}
          serviceName={attemptedService}
        />

        {/* SEARCH */}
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

        {/* ADD MONEY */}
        <AddMoneyModal
          isOpen={isAddMoneyOpen}
          onClose={() => setIsAddMoneyOpen(false)}
          onSuccess={handleServiceSuccess}
          contacts={contacts}
        />

        {/* SERVICE */}
        <ServiceModal
          isOpen={isServiceModalOpen}
          onClose={() => setIsServiceModalOpen(false)}
          onSuccess={handleServiceSuccess}
          serviceName={activeService}
        />

        {/* DRIVE PACK */}
        <DrivePackModal
          isOpen={isDrivePackOpen}
          onClose={() => setIsDrivePackOpen(false)}
          onSuccess={handleServiceSuccess}
        />

        {/* PAY BILL */}
        <PayBillModal
          isOpen={isPayBillOpen}
          onClose={() => setIsPayBillOpen(false)}
          onSuccess={handleServiceSuccess}
        />

        {/* BANKING */}
        <BankingModal
          isOpen={isBankingOpen}
          onClose={() => setIsBankingOpen(false)}
          onSuccess={handleServiceSuccess}
        />

        {/* E-COMMERCE */}
        <EcommerceModal
          isOpen={isEcommerceOpen}
          onClose={() => setIsEcommerceOpen(false)}
        />

        {/* RECHARGE */}
        <RechargeModal
          isOpen={isRechargeOpen}
          onClose={() => setIsRechargeOpen(false)}
          onSuccess={handleServiceSuccess}
          contacts={contacts}
        />

        {/* MOBILE BANKING */}
        <MobileBankingModal
          isOpen={isMobileBankingOpen}
          onClose={() => setIsMobileBankingOpen(false)}
          onSuccess={handleServiceSuccess}
          providerName={activeProvider}
          contacts={contacts}
        />

        {/* PIN CHANGE */}
        <PinChangeModal
          isOpen={isPinChangeOpen}
          onClose={() => setIsPinChangeOpen(false)}
        />

        {/* PASSWORD CHANGE */}
        <PasswordChangeModal
          isOpen={isPasswordChangeOpen}
          onClose={() => setIsPasswordChangeOpen(false)}
        />

        {/* LOGOUT CONFIRM */}
        <LogoutConfirmModal
          isOpen={isLogoutConfirmOpen}
          onClose={() => setIsLogoutConfirmOpen(false)}
          onConfirm={handleLogout}
          loading={logoutLoading}
        />

        {/* PROFILE */}
        <ProfileModal
          isOpen={isProfileOpen}
          onClose={() => setIsProfileOpen(false)}
          user={user}
          userInitials={userInitials}
        />

      </div>
    </div>
  );
}
