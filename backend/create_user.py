import os
import django
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'config.settings')
django.setup()
from authentication.models import User
user, created = User.objects.get_or_create(username='testlandlord', email='test@test.com', role='landlord')
if created:
    user.set_password('password123')
    user.save()
