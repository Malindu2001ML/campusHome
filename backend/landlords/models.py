from django.db import models
from authentication.models import User


class LandlordProfile(models.Model):
    landlord = models.OneToOneField(
        User,
        on_delete=models.CASCADE,
        related_name='landlord_profile'
    )
    address = models.TextField()
    nic_number = models.CharField(max_length=20, unique=True)
    is_verified = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.landlord.username} - Profile"


class VerificationDocument(models.Model):
    DOC_TYPES = [
        ('nic', 'NIC'),
        ('ownership', 'Property Ownership'),
        ('utility', 'Utility Bill'),
    ]

    landlord = models.ForeignKey(
        User,
        on_delete=models.CASCADE,
        related_name='documents'
    )
    doc_type = models.CharField(max_length=20, choices=DOC_TYPES)
    document = models.FileField(upload_to='verification_docs/')
    is_approved = models.BooleanField(default=False)
    uploaded_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.landlord.username} - {self.doc_type}"