import { Route, Routes } from 'react-router';
import CityMap from './components/CityMap';
import Header from './components/Header';
import AccountPage from './pages/AccountPage';
import FindPage from './pages/FindPage';
import OfferPage from './pages/OfferPage';
import TripsPage from './pages/TripsPage';

export default function App() {
  return (
    <div className="lg:grid lg:grid-cols-[minmax(0,1fr)_min(46vw,78vh)]">
      <div className="order-first h-[34vh] bg-bottle lg:sticky lg:top-0 lg:order-last lg:h-screen">
        <CityMap />
      </div>
      <div className="mx-auto w-full max-w-2xl px-5 pb-20 sm:px-8">
        <Header />
        <main>
          <Routes>
            <Route path="/" element={<FindPage />} />
            <Route path="/offer" element={<OfferPage />} />
            <Route path="/trips" element={<TripsPage />} />
            <Route path="/account" element={<AccountPage />} />
            <Route path="*" element={<FindPage />} />
          </Routes>
        </main>
      </div>
    </div>
  );
}
