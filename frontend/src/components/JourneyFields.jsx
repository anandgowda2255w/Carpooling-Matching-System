import { useJourney } from '../context/JourneyContext';

/** The "from A to B" part of a sentence. */
export default function JourneyFields() {
  const { places, from, to, setFrom, setTo } = useJourney();
  const options = places.map(p => <option key={p.id} value={p.id}>{p.name}</option>);
  return (
    <>
      from{' '}
      <select className="blank" aria-label="From" value={from ?? ''} onChange={e => setFrom(+e.target.value)}>{options}</select>{' '}
      to{' '}
      <select className="blank" aria-label="To" value={to ?? ''} onChange={e => setTo(+e.target.value)}>{options}</select>
    </>
  );
}
