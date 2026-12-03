from datetime import timedelta

from django.contrib.auth.models import User
from django.core.cache import cache
from django.utils import timezone
from rest_framework.test import APIClient, APITestCase

from rides.models import Booking, Place, Ride


class RideApiTests(APITestCase):
    def setUp(self):
        cache.clear()
        self.driver, self.rider, self.other = (
            User.objects.create_user(n, password="pw", first_name=n) for n in ("driver", "rider", "other"))
        self.start, self.end = Place.objects.get(name="Hebbal"), Place.objects.get(name="Electronic City")
        self.at = timezone.now() + timedelta(days=1)
        self.ride = Ride.objects.create(driver=self.driver, origin=self.start, destination=self.end,
                                        departs_at=self.at, seats=1, price=80)
        self.stops = {"pickup": self.start.id, "dropoff": self.end.id}

    def book(self, user, stops=None):
        self.client.force_authenticate(user)
        return self.client.post(f"/api/rides/{self.ride.id}/book", stops or self.stops)

    def search(self):
        return self.client.get("/api/rides/search", {**self.stops, "at": self.at.isoformat()}).json()

    def test_search_book_and_cancel(self):
        self.assertEqual(self.search()[0]["ride"]["seats_left"], 1)
        booking = self.book(self.rider)
        self.assertEqual(booking.status_code, 201)
        self.assertEqual(len(self.client.get("/api/trips").json()["riding"]), 1)
        self.client.force_authenticate(None)
        self.assertEqual(self.search(), [])  # full

        self.client.force_authenticate(self.other)
        self.assertEqual(self.client.delete(f"/api/bookings/{booking.json()['id']}").status_code, 404)
        self.client.force_authenticate(self.rider)
        self.assertEqual(self.client.delete(f"/api/bookings/{booking.json()['id']}").status_code, 204)

    def test_booking_rules(self):
        self.assertEqual(self.book(self.driver).status_code, 400)
        backwards = {"pickup": self.end.id, "dropoff": self.start.id}
        self.assertEqual(self.book(self.rider, backwards).status_code, 400)
        self.assertEqual(self.book(self.rider).status_code, 201)
        self.assertEqual(self.book(self.rider).status_code, 400)
        self.assertEqual(self.book(self.other).status_code, 400)
        self.assertEqual(Booking.objects.count(), 1)

    def test_only_the_driver_can_cancel_a_ride(self):
        self.client.force_authenticate(self.other)
        self.assertEqual(self.client.delete(f"/api/rides/{self.ride.id}").status_code, 404)
        self.client.force_authenticate(self.driver)
        self.assertEqual(self.client.delete(f"/api/rides/{self.ride.id}").status_code, 204)

    def test_offering_a_ride(self):
        ride = {"origin": self.start.id, "destination": self.end.id, "departs_at": self.at, "seats": 3, "price": 90}
        self.assertEqual(self.client.post("/api/rides", ride).status_code, 403)
        self.client.force_authenticate(self.rider)
        self.assertEqual(self.client.post("/api/rides", ride).status_code, 201)
        for bad in ({"seats": 0}, {"destination": self.start.id}, {"departs_at": timezone.now() - timedelta(hours=1)}):
            self.assertEqual(self.client.post("/api/rides", {**ride, **bad}).status_code, 400, bad)


class AccountTests(APITestCase):
    def setUp(self):
        cache.clear()

    def test_register_then_log_in(self):
        details = {"name": "Asha", "email": "Asha@Example.com", "password": "green-auto-42"}
        self.assertEqual(self.client.post("/api/auth/register", details).status_code, 201)
        self.assertEqual(self.client.get("/api/auth/me").json()["user"]["name"], "Asha")
        self.assertEqual(self.client.post("/api/auth/register", details).status_code, 400)
        self.client.post("/api/auth/logout")
        self.assertIsNone(self.client.get("/api/auth/me").json()["user"])
        self.assertEqual(self.client.post("/api/auth/login", {**details, "password": "x"}).status_code, 400)
        self.assertEqual(self.client.post("/api/auth/login", details).status_code, 200)

    def test_login_needs_a_csrf_token(self):
        client = APIClient(enforce_csrf_checks=True)
        self.assertEqual(client.post("/api/auth/login", {"email": "a", "password": "b"}).status_code, 403)
