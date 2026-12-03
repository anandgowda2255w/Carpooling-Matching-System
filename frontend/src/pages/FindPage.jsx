import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router';
import { api } from '../api/client';
import JourneyFields from '../components/JourneyFields';
import MatchCard from '../components/MatchCard';
import Notice from '../components/Notice';
import WhenFields from '../components/WhenFields';
import { useAuth } from '../context/AuthContext';
import { useJourney } from '../context/JourneyContext';
import { tomorrowMorning, toISO } from '../lib/time';

export default function FindPage() {
  const { user } = useAuth();
  const { from, to, setPreview, error: placesError } = useJourney();
  const navigate = useNavigate();
  const [when, setWhen] = useState(tomorrowMorning);
  const [matches, setMatches] = useState(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!from || !to) return;
    let current = true; // ignore replies to an older search
    api.search({ pickup: from, dropoff: to, at: toISO(when) }).then(
      found => current && (setMatches(found), setError('')),
      e => current && (setMatches(null), setError(e.message)),
    );
    return () => { current = false; };
  }, [from, to, when, user]);

  const book = async ride => {
    if (!user) return navigate('/account');
    setBusy(true);
    try {
      await api.book(ride.id, { pickup: from, dropoff: to });
      setPreview(null);
      navigate('/trips');
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <h1 className="sr-only">Find a ride</h1>
      <p className="py-6 text-3xl leading-[1.6] font-medium tracking-tight sm:text-4xl sm:leading-[1.6]">
        I’m going <JourneyFields /> <WhenFields when={when} onChange={setWhen} />
      </p>
      <Notice>{error || placesError}</Notice>
      {matches && (
        <section aria-live="polite">
          <h2 className="mb-4 text-lg font-bold">
            {matches.length ? `${matches.length} ${matches.length === 1 ? 'driver is' : 'drivers are'} going your way` : 'Nobody is going your way yet'}
          </h2>
          {matches.length ? (
            <ul className="grid gap-4">{matches.map(m => <MatchCard key={m.ride.id} match={m} onBook={book} busy={busy} />)}</ul>
          ) : (
            <p className="text-moss">Try a different time, or pick a bigger stop near you on the map.</p>
          )}
        </section>
      )}
    </>
  );
}
