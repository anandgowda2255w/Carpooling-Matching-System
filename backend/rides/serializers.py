from django.utils import timezone
from rest_framework import serializers

from accounts.serializers import UserSerializer

from .models import Booking, Place, Ride


class PlaceSerializer(serializers.ModelSerializer):
    class Meta:
        model = Place
        fields = ["id", "name", "lat", "lng"]


class RideSerializer(serializers.ModelSerializer):
    driver = UserSerializer(read_only=True)
    seats_left = serializers.SerializerMethodField()

    class Meta:
        model = Ride
        fields = ["id", "driver", "origin", "destination", "departs_at", "seats", "seats_left", "price", "car"]

    def get_seats_left(self, ride):
        return ride.seats - len(ride.bookings.all())

    def validate_departs_at(self, value):
        if value <= timezone.now():
            raise serializers.ValidationError("Choose a time in the future.")
        return value

    def validate(self, data):
        origin, destination = data["origin"], data["destination"]
        if (origin.lat, origin.lng) == (destination.lat, destination.lng):
            raise serializers.ValidationError({"destination": "Choose two different places."})
        return data


class SearchSerializer(serializers.Serializer):
    pickup = serializers.PrimaryKeyRelatedField(queryset=Place.objects.all())
    dropoff = serializers.PrimaryKeyRelatedField(queryset=Place.objects.all())
    at = serializers.DateTimeField()


class MatchSerializer(serializers.Serializer):
    ride = RideSerializer()
    pickup_at = serializers.DateTimeField()
    dropoff_at = serializers.DateTimeField()
    detour_km = serializers.FloatField()
    score = serializers.IntegerField()


class BookingSerializer(serializers.ModelSerializer):
    ride = RideSerializer(read_only=True)
    rider = UserSerializer(read_only=True)

    class Meta:
        model = Booking
        fields = ["id", "ride", "rider", "pickup", "dropoff"]


class PassengerSerializer(serializers.ModelSerializer):
    rider = UserSerializer()

    class Meta:
        model = Booking
        fields = ["id", "rider", "pickup", "dropoff"]


class DrivingSerializer(RideSerializer):
    passengers = PassengerSerializer(source="bookings", many=True, read_only=True)

    class Meta(RideSerializer.Meta):
        fields = [*RideSerializer.Meta.fields, "passengers"]
