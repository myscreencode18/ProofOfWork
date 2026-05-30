// import React, { useEffect } from 'react';
// import { useNavigate, useSearchParams } from 'react-router-dom';
// import { Loader2, Zap } from 'lucide-react';
// import { useQuery } from '@tanstack/react-query';
// import useAuthStore from '../store/authStore';
// import { authAPI } from '../services/api';

// export default function AuthCallbackPage() {
//   const [params] = useSearchParams();
//   const token = params.get('token');
//   const navigate = useNavigate();
//   const { setAuth } = useAuthStore();

//   const { data, error } = useQuery({
//     queryKey: ['auth-callback', token],
//     queryFn: async () => {
//       if (!token) throw new Error('No token');
//       // Store token first so interceptor can use it
//       setAuth(token, null);
//       const res = await authAPI.getMe();
//       return res.data.user;
//     },
//     enabled: !!token,
//     retry: false
//   });

//   useEffect(() => {
//     if (data) {
//       setAuth(token, data);
//       navigate('/dashboard');
//     }
//   }, [data]);

//   useEffect(() => {
//     if (error || !token) {
//       navigate('/login?error=auth_failed');
//     }
//   }, [error]);

//   return (
//     <div className="min-h-screen bg-surface-950 flex items-center justify-center">
//       <div className="text-center space-y-4">
//         <div className="w-12 h-12 rounded-xl bg-brand-500 flex items-center justify-center mx-auto">
//           <Zap size={24} className="text-white" />
//         </div>
//         <div className="flex items-center gap-2 text-surface-400">
//           <Loader2 size={16} className="animate-spin" />
//           <span className="text-sm">Authenticating with GitHub...</span>
//         </div>
//       </div>
//     </div>
//   );
// }

import React, { useEffect, useRef } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Loader2, Zap } from 'lucide-react';
import useAuthStore from '../store/authStore';
import { authAPI } from '../services/api';

export default function AuthCallbackPage() {
  const [params] = useSearchParams();
  const token = params.get('token');
  const navigate = useNavigate();
  const { setAuth } = useAuthStore();
  const ran = useRef(false);

  useEffect(() => {
    // Guard: only run once
    if (ran.current) return;
    ran.current = true;

    if (!token) {
      console.error('No token in URL');
      navigate('/login?error=no_token');
      return;
    }

    const finish = async () => {
      try {
        // Set token so the axios interceptor sends it
        setAuth(token, null);
        const res = await authAPI.getMe();
        const user = res.data.user;
        setAuth(token, user);
        navigate('/dashboard', { replace: true });
      } catch (err) {
        console.error('Auth callback error:', err);
        navigate('/login?error=auth_failed', { replace: true });
      }
    };

    finish();
  }, []);  // empty deps — run once on mount

  return (
    <div className="min-h-screen bg-surface-950 flex items-center justify-center">
      <div className="text-center space-y-4">
        <div className="w-12 h-12 rounded-xl bg-brand-500 flex items-center justify-center mx-auto">
          <Zap size={24} className="text-white" />
        </div>
        <div className="flex items-center gap-2 text-surface-400">
          <Loader2 size={16} className="animate-spin" />
          <span className="text-sm">Signing you in...</span>
        </div>
      </div>
    </div>
  );
}
