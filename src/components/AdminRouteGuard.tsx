import * as React from 'react';
import { ArrowLeft, Loader2, LogOut, ShieldAlert, ShieldCheck } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { AdminLoginView } from './AdminLoginView';

interface AdminRouteGuardProps {
  currentPath: string;
  onUnauthorizedRedirect: (message: string) => void;
  onNavigateHome: () => void;
  onNormalizeToAdmin: () => void;
  children: React.ReactNode;
}

export const AdminRouteGuard: React.FC<AdminRouteGuardProps> = ({
  currentPath,
  onNavigateHome,
  onNormalizeToAdmin,
  children,
}) => {
  const { user, authReady, roleResolved, isAdmin, needsLegalConsent, logOut } = useAuth();
  const [switchingAccount, setSwitchingAccount] = React.useState(false);

  const isCheckingAccess = !authReady || (Boolean(user) && !roleResolved);

  React.useEffect(() => {
    if (isCheckingAccess) return;
    if (user && !needsLegalConsent && isAdmin && currentPath === '/admin/login') {
      onNormalizeToAdmin();
    }
  }, [
    isCheckingAccess,
    user,
    needsLegalConsent,
    isAdmin,
    currentPath,
    onNormalizeToAdmin,
  ]);

  const handleSwitchAccount = async () => {
    setSwitchingAccount(true);
    try {
      await logOut();
    } finally {
      setSwitchingAccount(false);
    }
  };

  if (isCheckingAccess) {
    return (
      <div className="min-h-screen bg-[#F8FAFC] flex flex-col items-center justify-center px-6">
        <div className="bg-white border border-slate-200 rounded-2xl px-8 py-7 flex flex-col items-center text-center max-w-sm w-full shadow-sm">
          <div className="w-10 h-10 rounded-xl bg-slate-900 text-white flex items-center justify-center mb-4">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <div className="flex items-center gap-2 text-sm font-semibold text-[var(--whisk-navy)]">
            <Loader2 className="w-4 h-4 animate-spin text-slate-500" />
            <span>Verifying administrator access...</span>
          </div>
          <p className="text-xs text-slate-500 mt-2">
            Checking your administrator permissions.
          </p>
        </div>
      </div>
    );
  }

  if (!user) {
    return <AdminLoginView onNavigateHome={onNavigateHome} />;
  }

  if (needsLegalConsent) {
    return (
      <div className="min-h-screen bg-[#F8FAFC] flex flex-col items-center justify-center px-6">
        <div className="bg-white border border-slate-200 rounded-2xl px-8 py-7 text-center max-w-md w-full shadow-sm">
          <h2 className="text-base font-bold text-[var(--whisk-navy)]">
            Complete Account Consent
          </h2>
          <p className="text-xs text-slate-500 mt-2 leading-relaxed">
            Review and accept the Whisk Terms of Service and Privacy Policy to finish verifying your administrator profile.
          </p>
        </div>
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <div className="min-h-screen bg-[#F8FAFC] flex flex-col items-center justify-center px-6 py-12">
        <div className="bg-white border border-slate-200 rounded-2xl p-8 max-w-md w-full shadow-sm text-center">
          <div className="w-12 h-12 rounded-2xl bg-amber-50 text-amber-600 border border-amber-200/70 flex items-center justify-center mx-auto mb-4">
            <ShieldAlert className="w-6 h-6" />
          </div>
          <h2 className="text-lg font-extrabold text-[var(--whisk-navy)] tracking-tight">
            Admin Account Required
          </h2>
          <p className="text-xs sm:text-sm text-slate-600 mt-2 leading-relaxed">
            You’re currently signed in as{' '}
            <span className="font-bold text-[var(--whisk-navy)] break-all">
              {user.email || user.displayName || 'a traveler account'}
            </span>
            , which does not have administrator access.
          </p>
          <p className="text-xs text-slate-500 mt-2 leading-relaxed">
            Sign out below to switch to your Whisk owner account.
          </p>

          <div className="mt-6 flex flex-col gap-2.5">
            <button
              type="button"
              onClick={handleSwitchAccount}
              disabled={switchingAccount}
              className="w-full h-11 rounded-xl bg-[var(--whisk-navy)] hover:bg-slate-800 text-white text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-2 transition-colors cursor-pointer disabled:opacity-60"
            >
              {switchingAccount ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <LogOut className="w-4 h-4" />
              )}
              <span>Sign Out &amp; Switch Account</span>
            </button>
            <button
              type="button"
              onClick={onNavigateHome}
              className="w-full h-11 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Return to Whisk</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  return <>{children}</>;
};
