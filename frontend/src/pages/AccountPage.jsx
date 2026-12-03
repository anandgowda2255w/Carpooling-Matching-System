import { useState } from 'react';
import { Navigate, useLocation } from 'react-router';
import Notice from '../components/Notice';
import { useAuth } from '../context/AuthContext';

export default function AccountPage() {
  const { user, login, register } = useAuth();
  const { state } = useLocation();
  const [isNew, setIsNew] = useState(false);
  const [error, setError] = useState('');

  if (user) return <Navigate to={state?.next ?? '/'} replace />;

  const submit = async e => {
    e.preventDefault();
    const details = Object.fromEntries(new FormData(e.currentTarget));
    try {
      await (isNew ? register : login)(details);
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <form onSubmit={submit} className="grid max-w-md gap-4">
      <h1 className="pt-6 text-4xl font-bold tracking-tight">{isNew ? 'Join Daari' : 'Welcome back'}</h1>
      {isNew && <label className="font-semibold">First name<input name="name" className="field mt-1 font-normal" required maxLength="60" autoComplete="given-name" /></label>}
      <label className="font-semibold">Email<input name="email" type="email" className="field mt-1 font-normal" required autoComplete="email" /></label>
      <label className="font-semibold">Password<input name="password" type="password" className="field mt-1 font-normal" required autoComplete={isNew ? 'new-password' : 'current-password'} /></label>
      <Notice>{error}</Notice>
      <button className="btn-auto text-lg">{isNew ? 'Create account' : 'Sign in'}</button>
      <button type="button" className="text-moss underline" onClick={() => { setIsNew(!isNew); setError(''); }}>
        {isNew ? 'I already have an account' : 'Create an account'}
      </button>
    </form>
  );
}
