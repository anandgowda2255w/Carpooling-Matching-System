import { createContext, useContext, useEffect, useState } from 'react';
import { api } from '../api/client';

const JourneyContext = createContext(null);

/** The places, and the journey being planned. Shared by the forms and the map. */
export function JourneyProvider({ children }) {
  const [places, setPlaces] = useState([]);
  const [from, setFrom] = useState(null);
  const [to, setTo] = useState(null);
  const [preview, setPreview] = useState(null); // a ride to outline on the map
  const [picking, setPicking] = useState('from'); // what the next click on the map sets
  const [error, setError] = useState('');

  useEffect(() => {
    api.places().then(list => {
      const id = name => (list.find(p => p.name === name) ?? list[0])?.id;
      setPlaces(list);
      setFrom(id('Hebbal'));
      setTo(id('Electronic City'));
    }, e => setError(e.message));
  }, []);

  const pick = id => {
    if (picking === 'from') {
      setFrom(id);
      if (id === to) setTo(from);
    } else {
      setTo(id);
      if (id === from) setFrom(to);
    }
    setPicking(picking === 'from' ? 'to' : 'from');
  };

  const place = id => places.find(p => p.id === id);

  return (
    <JourneyContext value={{ places, place, from, to, setFrom, setTo, pick, picking, preview, setPreview, error }}>
      {children}
    </JourneyContext>
  );
}

export const useJourney = () => useContext(JourneyContext);
