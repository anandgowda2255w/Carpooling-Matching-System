# Carpooling Matching System

カープーリングマッチングシステム

Daari ("the way" in Kannada) is a carpooling app for Bengaluru. Drivers post the trip they are making anyway, and riders find the ones that pass close to them.

![Finding a ride on the city map](docs/find.png)

## What it does

- Finds rides by route and time, not only by identical start and end points. A driver going from Hebbal to Electronic City also shows up for someone going from MG Road to HSR Layout.
- Scores each match by how far it goes out of the way and how close it is to the time you asked for.
- Lets you pick places on the map or from a list.
- Lets riders book and give up seats, and drivers offer and cancel rides.

## Run it

You need Python 3.12 or newer and Node 22 or newer.

```bash
cd backend
pip install -r requirements.txt
python manage.py migrate
python manage.py seed_demo
python manage.py runserver
```

`seed_demo` adds made-up drivers and a week of rides. In a second terminal:

```bash
cd frontend
npm install
npm run dev
```

Then open http://localhost:5173.

The app uses SQLite unless `MYSQL_DATABASE` is set. For MySQL, run `pip install mysqlclient` and set `MYSQL_DATABASE`, `MYSQL_USER`, `MYSQL_PASSWORD` and `MYSQL_HOST`.

## How matching works

[`rides/matching.py`](backend/rides/matching.py) treats the driver's route as a straight line. A ride matches when the pickup and drop-off are both within 3 km of that line, in the right order, and the car would reach the pickup within 90 minutes of the time you want. Pickup times are estimates from an average city speed, not live traffic.

## Where things are

| Folder | Contents |
| --- | --- |
| `backend/accounts` | Sign-up, login and sessions |
| `backend/rides` | Places, rides, bookings, matching and tests |
| `frontend/src/pages` | Find, offer, trips and account pages |
| `frontend/src/components` | The map, forms and ride cards |
| `frontend/src/context` | The signed-in user and the chosen journey |

Run the backend tests with `python manage.py test`.

Built with Django, Django REST Framework, React, Tailwind CSS and MySQL.
