import { useCallback, useEffect, useState } from 'react';
import { Link, Navigate } from 'react-router';
import { api } from '../api/client';
import ConfirmButton from '../components/ConfirmButton';
import Notice from '../components/Notice';
import { useAuth } from '../context/AuthContext';
import { useJourney } from '../context/JourneyContext';
import { clock, day } from '../lib/time';

function Trip({ when, from, to, children, action }) {
  const { place } = useJourney();
  return (
    <li className="flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-white p-5 ring-1 ring-ink/5">
      <div>
        <p className="text-sm text-moss">{day(when)}, {clock(when)}</p>
        <p className="text-xl font-bold">{place(from)?.name} to {place(to)?.name}</p>
        <p className="text-moss">{children}</p>
      </div>
      {action}
    </li>
  );
}

export default function TripsPage() {
  const { user } = useAuth();
  const [trips, setTrips] = useState(null);
  const [error, setError] = useState('');
  const load = useCallback(() => api.trips().then(setTrips, e => setError(e.message)), []);

  useEffect(() => { if (user) load(); }, [user, load]);
  if (user === null) return <Navigate to="/account" state={{ next: '/trips' }} replace />;

  const cancel = async action => {
    try {
      await action;
      await load();
    } catch (e) {
      setError(e.message);
    }
  };

  return (
    <>
      <h1 className="py-6 text-4xl font-bold tracking-tight">My trips</h1>
      <Notice>{error}</Notice>
      {trips && !trips.riding.length && !trips.driving.length && (
        <p className="text-moss">Nothing planned. <Link to="/" className="font-semibold text-ink underline">Find a ride</Link></p>
      )}
      {trips?.riding.length > 0 && (
        <section className="mb-10">
          <h2 className="mb-3 text-lg font-bold">Riding</h2>
          <ul className="grid gap-3">
            {trips.riding.map(b => (
              <Trip key={b.id} when={b.ride.departs_at} from={b.pickup} to={b.dropoff}
                action={<ConfirmButton confirm="Give up my seat" onConfirm={() => cancel(api.cancelBooking(b.id))}>Cancel</ConfirmButton>}>
                With {b.ride.driver.name}{b.ride.car && ` in a ${b.ride.car}`}. Pay ₹{b.ride.price}.
              </Trip>
            ))}
          </ul>
        </section>
      )}
      {trips?.driving.length > 0 && (
        <section>
          <h2 className="mb-3 text-lg font-bold">Driving</h2>
          <ul className="grid gap-3">
            {trips.driving.map(r => (
              <Trip key={r.id} when={r.departs_at} from={r.origin} to={r.destination}
                action={<ConfirmButton confirm="Cancel for everyone" onConfirm={() => cancel(api.cancelRide(r.id))}>Cancel</ConfirmButton>}>
                {r.passengers.length ? `With ${r.passengers.map(p => p.rider.name).join(', ')}` : 'No passengers yet'}. {r.seats_left} of {r.seats} seats free.
              </Trip>
            ))}
          </ul>
        </section>
      )}
    </>
  );
}
