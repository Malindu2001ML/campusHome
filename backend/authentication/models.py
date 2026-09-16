from django.contrib.auth.models import AbstractUser
from django.db import models
from django.core.exceptions import ValidationError


class User(AbstractUser):
    ROLES = [
        ('student', 'Student'),
        ('landlord', 'Landlord'),
        ('admin', 'Admin'),
    ]

    role = models.CharField(max_length=10, choices=ROLES)
    mobile = models.CharField(max_length=15)
    is_verified = models.BooleanField(default=False)

    def clean(self):
        if self.role == 'student':
            if not self.email.endswith('@kdu.ac.lk'):
                raise ValidationError(
                    'Student email must be @kdu.ac.lk'
                )

    def __str__(self):
        return f"{self.username} ({self.role})"