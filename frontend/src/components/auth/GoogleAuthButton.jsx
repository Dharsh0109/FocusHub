import { useCallback, useEffect, useRef, useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { toast } from 'react-toastify';

const GOOGLE_CLIENT_ID = process.env.REACT_APP_GOOGLE_CLIENT_ID || '';

let gsiScriptPromise = null;

const loadGoogleIdentityServices = () => {
  if (window.google?.accounts?.id) return Promise.resolve();
  if (gsiScriptPromise) return gsiScriptPromise;

  gsiScriptPromise = new Promise((resolve, reject) => {
    const script = document.createElement('script');
    script.src = 'https://accounts.google.com/gsi/client';
    script.async = true;
    script.defer = true;
    script.onload = resolve;
    script.onerror = () => {
      gsiScriptPromise = null;
      reject(new Error('Google Sign-In could not be loaded'));
    };
    document.head.appendChild(script);
  });

  return gsiScriptPromise;
};

export default function GoogleAuthButton({ onSuccess, label = 'Continue with Google' }) {
  const { googleLogin } = useAuth();
  const [loading, setLoading] = useState(false);
  const [scriptLoading, setScriptLoading] = useState(Boolean(GOOGLE_CLIENT_ID));
  const buttonRef = useRef(null);

  const handleCredentialResponse = useCallback(async (response) => {
    if (!response?.credential) {
      toast.error('Google did not return a valid credential');
      return;
    }

    setLoading(true);
    try {
      const result = await googleLogin(response.credential);

      if (result?.needsOnboarding) {
        onSuccess?.({ ...result, idToken: response.credential });
      } else {
        toast.success('Signed in with Google! 🎉');
        onSuccess?.(result);
      }
    } catch (err) {
      toast.error(err.message || 'Google sign-in failed');
    } finally {
      setLoading(false);
    }
  }, [googleLogin, onSuccess]);

  useEffect(() => {
    if (!GOOGLE_CLIENT_ID) {
      setScriptLoading(false);
      return undefined;
    }

    let cancelled = false;
    setScriptLoading(true);

    loadGoogleIdentityServices()
      .then(() => {
        if (cancelled) return;
        if (!window.google?.accounts?.id || !buttonRef.current) {
          setScriptLoading(false);
          throw new Error('Google Sign-In could not be initialized');
        }

        window.google.accounts.id.initialize({
          client_id: GOOGLE_CLIENT_ID,
          callback: (response) => {
            void handleCredentialResponse(response);
          },
          auto_select: false,
          cancel_on_tap_outside: true,
        });

        window.google.accounts.id.renderButton(buttonRef.current, {
          type: 'standard',
          theme: 'outline',
          size: 'large',
          shape: 'rectangular',
          text: label.includes('Sign up') ? 'signup_with' : 'signin_with',
          width: 320,
        });
        setScriptLoading(false);
      })
      .catch((err) => {
        if (cancelled) return;
        setScriptLoading(false);
        toast.error(err.message || 'Google Sign-In could not be initialized');
      });

    return () => {
      cancelled = true;
    };
  }, [handleCredentialResponse, label]);

  const handleClick = () => {
    if (!GOOGLE_CLIENT_ID) {
      toast.error('Google OAuth is not configured. Set REACT_APP_GOOGLE_CLIENT_ID in .env');
      return;
    }
    toast.error('Google Sign-In is still loading. Please try again.');
  };

  return (
    <div style={{ width: '100%', display: 'flex', justifyContent: 'center', minHeight: 44 }}>
      {GOOGLE_CLIENT_ID ? (
        <div ref={buttonRef} aria-label={label} />
      ) : (
        <button type="button" onClick={handleClick} className="auth-btn-google">
          Continue with Google
        </button>
      )}
      {(loading || scriptLoading) && (
        <span className="auth-spinner auth-spinner-dark" style={{ marginLeft: 8 }} aria-label="Loading Google Sign-In" />
      )}
    </div>
  );
}
