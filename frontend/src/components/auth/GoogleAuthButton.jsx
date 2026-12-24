import { useEffect, useRef, useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { toast } from 'react-toastify';

const GOOGLE_CLIENT_ID = process.env.REACT_APP_GOOGLE_CLIENT_ID || '';

// Global flag to ensure GSI is only initialized once
let gsiInitialized = false;

export default function GoogleAuthButton({ onSuccess, label = 'Continue with Google' }) {
  const { googleLogin } = useAuth();
  const [loading, setLoading] = useState(false);
  const buttonRef = useRef(null);

  useEffect(() => {
    if (!GOOGLE_CLIENT_ID || gsiInitialized) return;

    const initGSI = () => {
      if (!window.google || gsiInitialized) return;

      gsiInitialized = true;

      window.google.accounts.id.initialize({
        client_id: GOOGLE_CLIENT_ID,
        callback: (response) => {
          void handleCredentialResponse(response);
        },
        auto_select: false,
        cancel_on_tap_outside: true,
      });

      if (buttonRef.current) {
        window.google.accounts.id.renderButton(buttonRef.current, {
          type: 'standard',
          theme: 'outline',
          size: 'large',
          shape: 'rectangular',
          text: label.includes('Sign up') ? 'signup_with' : 'signin_with',
          width: 320,
        });
      }
    };

    if (window.google) {
      initGSI();
    } else {
      const script = document.createElement('script');
      script.src = 'https://accounts.google.com/gsi/client';
      script.async = true;
      script.defer = true;
      script.onload = initGSI;
      document.head.appendChild(script);
    }
  }, []);

  const handleCredentialResponse = async (response) => {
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
  };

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
      {loading && <span className="auth-spinner auth-spinner-dark" style={{ marginLeft: 8 }} />}
    </div>
  );
}
