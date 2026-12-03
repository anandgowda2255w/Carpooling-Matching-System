from django.urls import path

from . import views

urlpatterns = [
    path("places", views.PlaceList.as_view()),
    path("rides", views.RideCreate.as_view()),
    path("rides/search", views.RideSearch.as_view()),
    path("rides/<int:pk>", views.RideDetail.as_view()),
    path("rides/<int:pk>/book", views.BookRide.as_view()),
    path("bookings/<int:pk>", views.BookingDetail.as_view()),
    path("trips", views.TripList.as_view()),
]
