import { days, TIMES } from '../lib/time';

const options = pairs => pairs.map(([value, label]) => <option key={value} value={value}>{label}</option>);

/** The "tomorrow around 9:00 am" part of a sentence. */
export default function WhenFields({ when, onChange, word = 'around' }) {
  const set = e => onChange({ ...when, [e.target.name]: e.target.value });
  return (
    <>
      <select name="date" className="blank" aria-label="Day" value={when.date} onChange={set}>{options(days())}</select>{' '}
      {word}{' '}
      <select name="time" className="blank" aria-label="Time" value={when.time} onChange={set}>{options(TIMES)}</select>
    </>
  );
}
