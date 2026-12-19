from datetime import datetime, timedelta, timezone
from types import SimpleNamespace as Obj

from django.test import SimpleTestCase

from rides.matching import find_matches

HEBBAL, MG_ROAD = Obj(lat=13.0354, lng=77.5988), Obj(lat=12.9756, lng=77.6068)
KORAMANGALA, E_CITY = Obj(lat=12.9352, lng=77.6245), Obj(lat=12.8452, lng=77.6602)
WHITEFIELD = Obj(lat=12.9698, lng=77.7500)
NINE = datetime(2030, 1, 1, 9, tzinfo=timezone.utc)


class MatchingTests(SimpleTestCase):
    def find(self, pickup, dropoff, at=NINE):
        return find_matches([Obj(origin=HEBBAL, destination=E_CITY, departs_at=NINE)], pickup, dropoff, at)

    def test_matches_stops_along_the_way(self):
        [match] = self.find(MG_ROAD, KORAMANGALA)
        self.assertTrue(NINE < match.pickup_at < match.dropoff_at)

    def test_exact_route_and_time_scores_100(self):
        self.assertEqual(self.find(HEBBAL, E_CITY)[0].score, 100)

    def test_rejects_wrong_direction_far_away_and_wrong_time(self):
        self.assertEqual(self.find(KORAMANGALA, MG_ROAD), [])
        self.assertEqual(self.find(MG_ROAD, WHITEFIELD), [])
        self.assertEqual(self.find(HEBBAL, E_CITY, NINE + timedelta(hours=2)), [])


    def test_zero_length_ride_does_not_hide_a_valid_match(self):
        broken = Obj(origin=HEBBAL, destination=Obj(**vars(HEBBAL)), departs_at=NINE)
        valid = Obj(origin=HEBBAL, destination=E_CITY, departs_at=NINE)
        self.assertEqual([m.ride for m in find_matches([broken, valid], HEBBAL, E_CITY, NINE)], [valid])
