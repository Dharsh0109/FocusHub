import { useEffect, useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { toast } from 'react-toastify';

const GOOGLE_CLIENT_ID = process.env.REACT_APP_GOOGLE_CLIENT_ID || '';

// Global flag to ensure GSI is only initialized once
let gsiInitialized = false;
let gsiCallback = null;

// Decode JWT payload (Google ID token)
const decodeJWT = (token) => {
  try {
    const base64Url = token.split('.')[1];
    const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
    const jsonPayload = decodeURIComponent(
      atob(base64)
        .split('')
        .map((c) => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
        .join('')
    );
    return JSON.parse(jsonPayload);
  } catch {
    return null;
  }
};

export default function GoogleAuthButton({ onSuccess, label = 'Continue with Google' }) {
  const { googleLogin } = useAuth();
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!GOOGLE_CLIENT_ID || gsiInitialized) return;

    const initGSI = () => {
      if (!window.google || gsiInitialized) return;
      
      gsiInitialized = true;
      
      window.google.accounts.id.initialize({
        client_id: GOOGLE_CLIENT_ID,
        callback: (response) => {
          if (gsiCallback) gsiCallback(response);
        },
        auto_select: false,
        cancel_on_tap_outside: true,
      });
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
      // Decode the JWT ID token
      const payload = decodeJWT(response.credential);
      
      if (!payload) {
        throw new Error('Failed to decode Google credential');
      }

      // Send user info to backend
      const result = await googleLogin(null, {
        email: payload.email,
        name: payload.name,
        picture: payload.picture,
        sub: payload.sub,
      });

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
    if (!window.google) {
      toast.error('Google Sign-In not loaded. Please refresh.');
      return;
    }
    
    // Set the callback for this button click
    gsiCallback = handleCredentialResponse;
    window.google.accounts.id.prompt();
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      disabled={loading}
      className="auth-btn-google"
    >
      {loading ? (
        <span className="auth-spinner auth-spinner-dark" />
      ) : (
        <>
          <svg width="18" height="18" viewBox="0 0 48 48" style={{ flexShrink: 0 }}>
            <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"/>
            <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"/>
            <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"/>
            <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"/>
          </svg>
          {label}
        </>
      )}
    </button>
  );
}
