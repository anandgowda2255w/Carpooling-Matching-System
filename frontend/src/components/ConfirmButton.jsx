import { useState } from 'react';

/** Asks for a second click before doing something that can't be undone. */
export default function ConfirmButton({ children, confirm, onConfirm }) {
  const [asking, setAsking] = useState(false);
  return (
    <button className={asking ? 'btn bg-red-700 text-white' : 'btn-quiet'}
      onClick={() => (asking ? onConfirm() : setAsking(true))} onBlur={() => setAsking(false)}>
      {asking ? confirm : children}
    </button>
  );
}
