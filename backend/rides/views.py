from datetime import timedelta

from django.db import transaction
from django.shortcuts import get_object_or_404
from django.utils import timezone
from rest_framework.exceptions import ValidationError
from rest_framework.permissions import AllowAny
from rest_framework.response import Response
from rest_framework.views import APIView

from .matching import MAX_DETOUR_KM, MAX_WAIT, find_matches, project
from .models import Booking, Place, Ride
from .serializers import (BookingSerializer, DrivingSerializer, MatchSerializer, PlaceSerializer, RideSerializer,
                          SearchSerializer)

# No ride in the city takes longer than this, so earlier departures can't match
LONGEST_RIDE = timedelta(hours=4)


def upcoming():
    rides = Ride.objects.select_related("driver", "origin", "destination").prefetch_related("bookings__rider")
    return rides.filter(departs_at__gt=timezone.now())


class PlaceList(APIView):
    permission_classes = [AllowAny]

    def get(self, request):
        return Response(PlaceSerializer(Place.objects.all(), many=True).data)


class RideSearch(APIView):
    permission_classes = [AllowAny]

    def get(self, request):
        query = SearchSerializer(data=request.query_params)
        query.is_valid(raise_exception=True)
        at = query.validated_data["at"]
        rides = upcoming().filter(departs_at__range=(at - MAX_WAIT - LONGEST_RIDE, at + MAX_WAIT))
        if request.user.is_authenticated:
            rides = rides.exclude(driver=request.user).exclude(bookings__rider=request.user)
        rides = [r for r in rides if r.seats > len(r.bookings.all())]
        matches = find_matches(rides, query.validated_data["pickup"], query.validated_data["dropoff"], at)
        return Response(MatchSerializer(matches, many=True).data)


class RideCreate(APIView):
    def post(self, request):
        form = RideSerializer(data=request.data)
        form.is_valid(raise_exception=True)
        ride = form.save(driver=request.user)
        return Response(RideSerializer(ride).data, status=201)


class RideDetail(APIView):
    def delete(self, request, pk):
        get_object_or_404(upcoming(), pk=pk, driver=request.user).delete()
        return Response(status=204)


class BookRide(APIView):
    @transaction.atomic
    def post(self, request, pk):
        # Locking the ride stops two people taking the last seat
        ride = get_object_or_404(Ride.objects.select_for_update(), pk=pk, departs_at__gt=timezone.now())
        form = BookingSerializer(data=request.data)
        form.is_valid(raise_exception=True)
        start, start_off = project(ride, form.validated_data["pickup"])
        end, end_off = project(ride, form.validated_data["dropoff"])

        if ride.driver == request.user:
            raise ValidationError({"detail": "This is your own ride."})
        if ride.bookings.filter(rider=request.user).exists():
            raise ValidationError({"detail": "You already have a seat on this ride."})
        if ride.bookings.count() >= ride.seats:
            raise ValidationError({"detail": "The last seat was just taken."})
        if start >= end or max(start_off, end_off) > MAX_DETOUR_KM:
            raise ValidationError({"detail": "This ride doesn't pass your stops."})
        booking = form.save(ride=ride, rider=request.user)
        return Response(BookingSerializer(booking).data, status=201)


class BookingDetail(APIView):
    def delete(self, request, pk):
        get_object_or_404(Booking, pk=pk, rider=request.user, ride__departs_at__gt=timezone.now()).delete()
        return Response(status=204)


class TripList(APIView):
    """Everything coming up for the signed-in user."""

    def get(self, request):
        riding = Booking.objects.filter(rider=request.user, ride__in=upcoming()).order_by("ride__departs_at")
        return Response({
            "driving": DrivingSerializer(upcoming().filter(driver=request.user), many=True).data,
            "riding": BookingSerializer(riding.select_related("ride__driver", "rider"), many=True).data,
        })
