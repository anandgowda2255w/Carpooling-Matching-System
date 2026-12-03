import { useState } from 'react';
import { Navigate, useNavigate } from 'react-router';
import { api } from '../api/client';
import JourneyFields from '../components/JourneyFields';
import Notice from '../components/Notice';
import WhenFields from '../components/WhenFields';
import { useAuth } from '../context/AuthContext';
import { useJourney } from '../context/JourneyContext';
import { tomorrowMorning, toISO } from '../lib/time';

export default function OfferPage() {
  const { user } = useAuth();
  const { from, to } = useJourney();
  const navigate = useNavigate();
  const [when, setWhen] = useState(tomorrowMorning);
  const [ride, setRide] = useState({ seats: 3, price: 80, car: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const set = e => setRide({ ...ride, [e.target.name]: e.target.value });

  if (user === null) return <Navigate to="/account" state={{ next: '/offer' }} replace />;

  const submit = async e => {
    e.preventDefault();
    setBusy(true);
    try {
      await api.offer({ ...ride, origin: from, destination: to, departs_at: toISO(when) });
      navigate('/trips');
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  };

  return (
    <form onSubmit={submit}>
      <h1 className="sr-only">Offer a ride</h1>
      <p className="py-6 text-3xl leading-[1.6] font-medium tracking-tight sm:text-4xl sm:leading-[1.6]">
        I’m driving <JourneyFields /> <WhenFields when={when} onChange={setWhen} word="at" /> with room for{' '}
        <input type="number" name="seats" className="blank" aria-label="Seats" min="1" max="6" required value={ride.seats} onChange={set} /> at{' '}
        <span className="whitespace-nowrap">₹<input type="number" name="price" className="blank" aria-label="Price per seat in rupees" min="0" max="2000" required value={ride.price} onChange={set} /></span> each
      </p>
      <label className="block font-semibold">
        Your car
        <input name="car" className="field mt-1 font-normal" maxLength="60" placeholder="White Swift" value={ride.car} onChange={set} />
      </label>
      <Notice>{error}</Notice>
      <button className="btn-auto mt-6 text-lg" disabled={busy}>Offer this ride</button>
    </form>
  );
}
