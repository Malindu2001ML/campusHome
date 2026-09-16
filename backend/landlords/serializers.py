from rest_framework import serializers
from .models import LandlordProfile, VerificationDocument


class LandlordProfileSerializer(serializers.ModelSerializer):
    landlord_name = serializers.CharField(
        source='landlord.username',
        read_only=True
    )
    landlord_email = serializers.CharField(
        source='landlord.email',
        read_only=True
    )

    class Meta:
        model = LandlordProfile
        fields = [
            'id',
            'landlord_name',
            'landlord_email',
            'address',
            'nic_number',
            'is_verified',
            'created_at',
        ]
        read_only_fields = ['is_verified']


class VerificationDocumentSerializer(serializers.ModelSerializer):
    class Meta:
        model = VerificationDocument
        fields = [
            'id',
            'doc_type',
            'document',
            'is_approved',
            'uploaded_at',
        ]
        read_only_fields = ['is_approved']