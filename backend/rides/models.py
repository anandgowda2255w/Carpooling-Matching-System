from django.conf import settings
from django.core.validators import MaxValueValidator, MinValueValidator
from django.db import models


class Place(models.Model):
    name = models.CharField(max_length=60, unique=True)
    lat = models.FloatField()
    lng = models.FloatField()

    class Meta:
        ordering = ["name"]

    def __str__(self):
        return self.name


class Ride(models.Model):
    driver = models.ForeignKey(settings.AUTH_USER_MODEL, models.CASCADE, related_name="rides")
    origin = models.ForeignKey(Place, models.PROTECT, related_name="+")
    destination = models.ForeignKey(Place, models.PROTECT, related_name="+")
    departs_at = models.DateTimeField(db_index=True)
    seats = models.PositiveSmallIntegerField(validators=[MinValueValidator(1), MaxValueValidator(6)])
    price = models.PositiveIntegerField("price per seat in rupees", validators=[MaxValueValidator(2000)])
    car = models.CharField(max_length=60, blank=True)

    class Meta:
        ordering = ["departs_at"]

    def __str__(self):
        return f"{self.origin} to {self.destination}"


class Booking(models.Model):
    ride = models.ForeignKey(Ride, models.CASCADE, related_name="bookings")
    rider = models.ForeignKey(settings.AUTH_USER_MODEL, models.CASCADE, related_name="bookings")
    pickup = models.ForeignKey(Place, models.PROTECT, related_name="+")
    dropoff = models.ForeignKey(Place, models.PROTECT, related_name="+")

    class Meta:
        constraints = [models.UniqueConstraint(fields=["ride", "rider"], name="one_seat_per_rider")]

    def __str__(self):
        return f"{self.rider} on {self.ride}"
