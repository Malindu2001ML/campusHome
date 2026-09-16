from django.contrib import admin
from .models import Property, PropertyImage


@admin.register(Property)
class PropertyAdmin(admin.ModelAdmin):
    list_display = [
        'title',
        'landlord',
        'location',
        'rent_price',
        'status',
        'created_at'
    ]
    list_filter = ['status', 'has_wifi', 'has_parking']
    search_fields = ['title', 'location']
    list_editable = ['status']


@admin.register(PropertyImage)
class PropertyImageAdmin(admin.ModelAdmin):
    list_display = ['property', 'uploaded_at']