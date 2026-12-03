from django.db import migrations

PLACES = [
    ("Kempegowda Airport", 13.1986, 77.7066), ("Yelahanka", 13.1007, 77.5963), ("Hebbal", 13.0354, 77.5988),
    ("Yeshwanthpur", 13.0280, 77.5400), ("Malleshwaram", 13.0031, 77.5643), ("Majestic", 12.9767, 77.5713),
    ("MG Road", 12.9756, 77.6068), ("Indiranagar", 12.9784, 77.6408), ("KR Puram", 13.0077, 77.6950),
    ("Whitefield", 12.9698, 77.7500), ("Marathahalli", 12.9569, 77.7011), ("Bellandur", 12.9304, 77.6784),
    ("Koramangala", 12.9352, 77.6245), ("HSR Layout", 12.9116, 77.6389), ("Electronic City", 12.8452, 77.6602),
    ("Jayanagar", 12.9250, 77.5938), ("Banashankari", 12.9255, 77.5468), ("Kengeri", 12.9177, 77.4838),
]


def add_places(apps, schema_editor):
    Place = apps.get_model("rides", "Place")
    Place.objects.bulk_create(Place(name=name, lat=lat, lng=lng) for name, lat, lng in PLACES)


class Migration(migrations.Migration):
    dependencies = [("rides", "0001_initial")]
    operations = [migrations.RunPython(add_places, migrations.RunPython.noop)]
