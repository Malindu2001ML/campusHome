from django.db import models
from authentication.models import User


class Property(models.Model):
    STATUS = [
        ('pending', 'Pending'),
        ('approved', 'Approved'),
        ('rejected', 'Rejected'),
    ]

    landlord = models.ForeignKey(
        User,
        on_delete=models.CASCADE,
        related_name='properties'
    )
    title = models.CharField(max_length=200)
    description = models.TextField()
    rent_price = models.DecimalField(max_digits=10, decimal_places=2)
    distance_km = models.FloatField()
    location = models.CharField(max_length=200)
    beds = models.IntegerField()
    baths = models.IntegerField()
    has_wifi = models.BooleanField(default=False)
    has_parking = models.BooleanField(default=False)
    has_water = models.BooleanField(default=False)
    status = models.CharField(
        max_length=10,
        choices=STATUS,
        default='pending'
    )
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        indexes = [
            models.Index(fields=['rent_price']),
            models.Index(fields=['distance_km']),
            models.Index(fields=['status']),
        ]

    def __str__(self):
        return f"{self.title} - {self.location}"


class PropertyImage(models.Model):
    property = models.ForeignKey(
        Property,
        related_name='images',
        on_delete=models.CASCADE
    )
    image = models.ImageField(upload_to='property_images/')
    uploaded_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"Image for {self.property.title}"