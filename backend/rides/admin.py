from django.contrib import admin

from .models import Booking, Place, Ride

admin.site.register([Place, Ride, Booking])
