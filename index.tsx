import * as React from 'react';
import ReactDOM from 'react-dom/client';
import { FirebaseCrashlytics } from 'firebase/crashlytics/react';
import './src/index.css';
import App from './App';
import { startAffiliateLinkPreservation } from './src/lib/preserveAffiliateLinks';
import { app, crashlytics, crashlyticsOptions } from './src/firebase';
import { FirebaseProvider } from './src/context/AuthContext';
import { ErrorBoundary } from './src/components/ErrorBoundary';
import { BookingExperienceProvider } from './src/context/BookingExperienceContext';
import { BookingExperienceHost } from './src/components/BookingExperienceHost';

// Google Maps Platform Tier 1 global quota & auth failure listener
(window as any).gm_authFailure = () => {
  window.dispatchEvent(new CustomEvent('gmp-quota-exceeded'));
};
const origConsoleError = console.error;
console.error = (...args: unknown[]) => {
  origConsoleError.apply(console, args);
  const msg = args.map((a) => String(a)).join(' ');
  if (msg.includes('OverQuotaMapError') || msg.includes('QuotaExceededError')) {
    window.dispatchEvent(new CustomEvent('gmp-quota-exceeded'));
  }
};

const rootElement = document.getElementById('root');
if (!rootElement) {
  throw new Error('Could not find root element to mount to');
}

startAffiliateLinkPreservation();

class CrashlyticsMountGuard extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean }
> {
  declare props: { children: React.ReactNode };
  state = { hasError: false };

  static getDerivedStateFromError(): { hasError: boolean } {
    return { hasError: true };
  }

  componentDidCatch(error: Error) {
    console.warn('Crashlytics React mount skipped:', error);
  }

  render() {
    return this.state.hasError ? null : this.props.children;
  }
}

function SafeFirebaseCrashlytics() {
  if (!crashlytics) return null;
  try {
    return (
      <CrashlyticsMountGuard>
        <FirebaseCrashlytics firebaseApp={app} crashlyticsOptions={crashlyticsOptions} />
      </CrashlyticsMountGuard>
    );
  } catch (mountErr) {
    console.warn('Crashlytics React mount skipped:', mountErr);
    return null;
  }
}

const root = ReactDOM.createRoot(rootElement);
root.render(
  <React.StrictMode>
    <SafeFirebaseCrashlytics />
    <ErrorBoundary>
      <FirebaseProvider>
        <BookingExperienceProvider>
          <App />
          <BookingExperienceHost />
        </BookingExperienceProvider>
      </FirebaseProvider>
    </ErrorBoundary>
  </React.StrictMode>
);
