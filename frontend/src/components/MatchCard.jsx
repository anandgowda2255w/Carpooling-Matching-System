import { useJourney } from '../context/JourneyContext';
import { clock } from '../lib/time';

export default function MatchCard({ match, onBook, busy }) {
  const { place, setPreview } = useJourney();
  const { ride } = match;
  return (
    <li className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-ink/5 transition hover:ring-2 hover:ring-leaf"
      onMouseEnter={() => setPreview(ride)} onMouseLeave={() => setPreview(null)}
      onFocus={() => setPreview(ride)} onBlur={() => setPreview(null)}>
      <div className="flex items-center gap-3 text-2xl font-bold tabular-nums">
        {clock(match.pickup_at)}
        <span className="h-1 flex-1 rounded-full bg-leaf/30"><span className="block h-full rounded-full bg-leaf" style={{ width: `${match.score}%` }} /></span>
        {clock(match.dropoff_at)}
      </div>
      <p className="mt-2 text-moss">
        <b className="text-ink">{ride.driver.name}</b>{ride.car && ` in a ${ride.car}`}, driving {place(ride.origin)?.name} to {place(ride.destination)?.name}
      </p>
      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        <span className="text-sm text-moss">
          {match.score}% match · {match.detour_km ? `${match.detour_km} km off the route` : 'exactly your route'} · {ride.seats_left} {ride.seats_left === 1 ? 'seat' : 'seats'} left
        </span>
        <button className="btn-auto" disabled={busy} onClick={() => onBook(ride)}>Take a seat for ₹{ride.price}</button>
      </div>
    </li>
  );
}
