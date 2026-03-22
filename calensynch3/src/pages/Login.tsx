import { signInWithPopup, OAuthProvider } from 'firebase/auth';
import { useNavigate } from 'react-router-dom';
import { auth, googleProvider } from '../lib/firebase';
import { motion } from 'motion/react';

export default function Login() {
  const navigate = useNavigate();

  const handleGoogleLogin = async () => {
    try {
      await signInWithPopup(auth, googleProvider);
      navigate('/');
    } catch (err: any) {
      if (err.code !== 'auth/popup-closed-by-user') {
        console.error('Login error:', err);
      }
    }
  };

  const handleMicrosoftLogin = async () => {
    try {
      const provider = new OAuthProvider('microsoft.com');
      await signInWithPopup(auth, provider);
      navigate('/');
    } catch (err: any) {
      if (err.code !== 'auth/popup-closed-by-user') {
        console.error('Microsoft login error:', err);
      }
    }
  };

  const handleAppleLogin = async () => {
    try {
      const provider = new OAuthProvider('apple.com');
      await signInWithPopup(auth, provider);
      navigate('/');
    } catch (err: any) {
      if (err.code !== 'auth/popup-closed-by-user') {
        console.error('Apple login error:', err);
      }
    }
  };

  return (
    <div className="min-h-screen bg-surface flex flex-col items-center justify-center p-6 text-center">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-md w-full"
      >
        <h1 className="serif-accent text-4xl md:text-6xl font-bold text-tertiary tracking-[4px] md:tracking-[8px] mb-4 uppercase">CALENSYNC</h1>
        <p className="text-on-surface-variant font-light tracking-[2px] md:tracking-[4px] uppercase text-[10px] md:text-xs mb-12 md:mb-16 opacity-80">
          The Academic Curator
        </p>

        <div className="bg-forest-deep p-8 md:p-12 rounded-3xl border border-outline-variant/10 shadow-2xl mb-12">
          <p className="text-on-surface font-light text-sm mb-10 leading-relaxed">
            Synchronize your academic life across institutions with editorial precision.
          </p>

          <div className="flex flex-col gap-3">
            <button
              onClick={handleGoogleLogin}
              className="w-full bg-white text-black py-4 px-6 rounded-xl flex items-center justify-center gap-4 hover:bg-opacity-90 transition-all shadow-lg"
            >
              <svg className="h-5 w-5" viewBox="0 0 24 24">
                <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z"/>
                <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
              </svg>
              <span className="font-semibold tracking-wider text-sm">Continue with Google</span>
            </button>

            <button
              onClick={handleMicrosoftLogin}
              className="w-full bg-white text-black py-4 px-6 rounded-xl flex items-center justify-center gap-4 hover:bg-opacity-90 transition-all shadow-lg"
            >
              <svg className="h-5 w-5" viewBox="0 0 21 21">
                <path fill="#f25022" d="M1 1h9v9H1z"/>
                <path fill="#7fba00" d="M11 1h9v9H11z"/>
                <path fill="#00a4ef" d="M1 11h9v9H1z"/>
                <path fill="#ffb900" d="M11 11h9v9H11z"/>
              </svg>
              <span className="font-semibold tracking-wider text-sm">Continue with Microsoft</span>
            </button>

            <button
              onClick={handleAppleLogin}
              className="w-full bg-white text-black py-4 px-6 rounded-xl flex items-center justify-center gap-4 hover:bg-opacity-90 transition-all shadow-lg"
            >
              <svg className="h-5 w-5" viewBox="0 0 384 512">
                <path fill="currentColor" d="M318.7 268.7c-.2-36.7 16.4-64.4 50-84.8-18.8-26.9-47.2-41.7-84.7-44.6-35.5-2.8-74.3 20.7-88.5 20.7-15 0-49.4-19.7-76.4-19.7C63.3 141.2 4 184.8 4 273.5q0 39.3 14.4 81.2c12.8 36.7 59 126.7 107.2 125.2 25.2-.6 43-17.9 75.8-17.9 31.8 0 48.3 17.9 76.4 17.9 48.6-.7 90.4-82.5 102.6-119.3-65.2-30.7-61.7-90-61.7-91.9zm-56.6-164.2c27.3-32.4 24.8-61.9 24-72.5-24.1 1.4-52 16.4-67.9 34.9-17.5 19.8-27.8 44.3-25.6 71.9 26.1 2 49.9-11.4 69.5-34.3z"/>
              </svg>
              <span className="font-semibold tracking-wider text-sm">Continue with Apple</span>
            </button>
          </div>
        </div>

        <p className="text-[9px] text-on-surface-variant/30 tracking-[4px] uppercase font-light">
          CalenSync v1.0.0
        </p>
      </motion.div>
    </div>
  );
}
