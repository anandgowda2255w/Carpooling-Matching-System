import { useMemo } from 'react';
import { useJourney } from '../context/JourneyContext';

// Map position from latitude and longitude, sized for Bengaluru.
// The airport is far north of everything else, so that last stretch is drawn shorter.
const NORTH = 13.11;
const position = p => {
  const lat = p.lat > NORTH ? NORTH + (p.lat - NORTH) * 0.35 : p.lat;
  return { ...p, x: (p.lng - 77.468) * 2740, y: (13.17 - lat) * 2810 };
};

// Labels go to the right of their dot, except where that would overlap another one
const LABEL_SIDE = {
  Majestic: 'left', Malleshwaram: 'left', Yeshwanthpur: 'left', Koramangala: 'left',
  'MG Road': 'bottom', Jayanagar: 'bottom', Banashankari: 'bottom', Kengeri: 'top',
};
const labelProps = ({ name, x }) => {
  const side = LABEL_SIDE[name] ?? (x > 560 ? 'left' : 'right');
  if (side === 'top' || side === 'bottom') return { textAnchor: 'middle', dy: side === 'top' ? -16 : 28 };
  return side === 'left' ? { textAnchor: 'end', dx: -14, dy: 6 } : { dx: 14, dy: 6 };
};

const line = (a, b) => `M${a.x} ${a.y}L${b.x} ${b.y}`;
const distance = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);

/** A light web joining every place to its nearest neighbours. */
const network = dots =>
  dots.flatMap(a => dots.filter(b => b !== a).sort((b, c) => distance(a, b) - distance(a, c)).slice(0, 3).map(b => line(a, b))).join('');

export default function CityMap() {
  const { places, from, to, pick, picking, preview } = useJourney();
  const dots = useMemo(() => places.map(position), [places]);
  const web = useMemo(() => network(dots), [dots]);
  const at = id => dots.find(d => d.id === id);
  const [a, b] = [at(from), at(to)];
  const route = a && b && a !== b ? line(a, b) : null;

  return (
    <svg viewBox="0 0 800 985" className="h-full w-full" role="group" aria-label="Map of Bengaluru">
      <text x="30" y="52" className="fill-white/70 text-[22px] max-sm:hidden">
        {picking === 'from' ? 'Tap where you start' : 'Now tap where you’re going'}
      </text>
      <path d={web} className="stroke-white/10" strokeWidth="2" />
      {preview && at(preview.origin) && (
        <path d={line(at(preview.origin), at(preview.destination))} className="stroke-leaf" strokeWidth="16" strokeLinecap="round" />
      )}
      {route && <path key={route} d={route} pathLength="1" className="route stroke-auto" strokeWidth="6" strokeLinecap="round" />}

      {dots.map(dot => {
        const chosen = dot.id === from || dot.id === to;
        return (
          <g key={dot.id} transform={`translate(${dot.x} ${dot.y})`} className="group cursor-pointer" role="button" tabIndex="0"
            aria-label={`${dot.name}${dot.id === from ? ', start' : dot.id === to ? ', destination' : ''}`}
            onClick={() => pick(dot.id)}
            onKeyDown={e => (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), pick(dot.id))}>
            <circle r="26" fill="transparent" />
            <circle r={chosen ? 11 : 6} strokeWidth="4"
              className={chosen ? 'fill-bottle stroke-auto' : 'fill-white/60 transition group-hover:fill-auto'} />
            <text {...labelProps(dot)} className={chosen ? 'fill-auto text-[25px] font-bold max-sm:text-[44px]' : 'fill-white/75 text-[19px] group-hover:fill-white max-sm:hidden'}
              stroke="var(--color-bottle)" strokeWidth="6" paintOrder="stroke">
              {dot.name}
            </text>
          </g>
        );
      })}

      {route && (
        <g key={`auto-${route}`} className="auto pointer-events-none" style={{ offsetPath: `path('${route}')` }}>
          <image href="/auto.svg" width="54" height="44" x="-27" y="-40" transform={b.x < a.x ? undefined : 'scale(-1 1)'} />
        </g>
      )}
    </svg>
  );
}
