from rest_framework import serializers
from .models import Property, PropertyImage


class PropertyImageSerializer(serializers.ModelSerializer):
    class Meta:
        model = PropertyImage
        fields = ['id', 'image', 'uploaded_at']


class PropertySerializer(serializers.ModelSerializer):
    images = PropertyImageSerializer(many=True, read_only=True)
    landlord_name = serializers.CharField(
        source='landlord.username',
        read_only=True
    )

    class Meta:
        model = Property
        fields = [
            'id',
            'landlord',
            'landlord_name',
            'title',
            'description',
            'rent_price',
            'distance_km',
            'location',
            'beds',
            'baths',
            'has_wifi',
            'has_parking',
            'has_water',
            'status',
            'images',
            'created_at',
            'updated_at',
        ]
        read_only_fields = ['landlord', 'status']