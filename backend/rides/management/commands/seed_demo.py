import random
from datetime import datetime, time, timedelta

from django.conf import settings
from django.contrib.auth.models import User
from django.core.management.base import BaseCommand, CommandError
from django.utils import timezone

from rides.models import Place, Ride

DRIVERS = [("Meera", "White Swift"), ("Arjun", "Blue Nexon"), ("Farah", "Red i20"), ("Kiran", "Grey Creta"),
           ("Divya", "Silver Baleno"), ("Rohan", "Black XUV300"), ("Ananya", "Green Tiago EV"), ("Joseph", "White City")]


class Command(BaseCommand):
    help = "Add made-up drivers and a week of rides, for trying the app locally."

    def handle(self, *args, **options):
        if not settings.DEBUG:
            raise CommandError("Demo data is for development only.")
        User.objects.filter(username__endswith="@demo.invalid").delete()
        places = list(Place.objects.all())
        rides = []
        for name, car in DRIVERS:
            driver = User(username=f"{name.lower()}@demo.invalid", first_name=name)
            driver.set_unusable_password()
            driver.save()
            for day in range(7):
                for hour in (random.randint(7, 11), random.randint(16, 20)):
                    origin, destination = random.sample(places, 2)
                    departs = datetime.combine(timezone.localdate() + timedelta(days=day),
                                               time(hour, random.choice([0, 15, 30, 45])))
                    rides.append(Ride(driver=driver, origin=origin, destination=destination, car=car,
                                      departs_at=timezone.make_aware(departs), seats=random.randint(1, 4),
                                      price=random.randrange(40, 160, 10)))
        # Popular commutes, so the first search always finds something
        home, work = Place.objects.get(name="Hebbal"), Place.objects.get(name="Electronic City")
        for ride in rides[::5]:
            ride.origin, ride.destination = (home, work) if ride.departs_at.astimezone().hour < 12 else (work, home)
        Ride.objects.bulk_create(rides)
        self.stdout.write(f"Added {len(DRIVERS)} drivers and {len(rides)} rides.")
