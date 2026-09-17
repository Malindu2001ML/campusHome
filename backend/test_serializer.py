import os
import django
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'config.settings')
django.setup()

from properties.serializers import PropertySerializer

data = {
    'title': 'Test',
    'description': 'Test',
    'rent_price': 45000,
    'distance_km': 1.5,
    'location': 'Test',
    'beds': 2,
    'baths': 1,
    'has_wifi': False,
    'has_parking': False,
    'has_water': False
}

serializer = PropertySerializer(data=data)
if serializer.is_valid():
    print('VALID')
else:
    print('INVALID:', serializer.errors)
