import { GoogleLogin } from '@react-oauth/google';
import { useNavigate } from 'react-router-dom';
import { googleLogin } from '../api/auth';
import { useAuth } from '../context/AuthContext';

export default function GoogleSignInButton({ onError, text = 'signin_with' }) {
  const navigate = useNavigate();
  const { refreshUser } = useAuth();
  const clientId = import.meta.env.VITE_GOOGLE_CLIENT_ID;

  if (!clientId) return null;

  const handleSuccess = async (credentialResponse) => {
    try {
      await googleLogin(credentialResponse.credential);
      await refreshUser();
      navigate('/dashboard');
    } catch (err) {
      onError?.(err.message || 'Google sign-in failed');
    }
  };

  return (
    <div className="w-full [&>div]:!w-full [&>div>div]:!w-full">
      <GoogleLogin
        onSuccess={handleSuccess}
        onError={() => onError?.('Google sign-in was cancelled or failed')}
        theme="outline"
        size="large"
        text={text}
        shape="rectangular"
        width="384"
      />
    </div>
  );
}
