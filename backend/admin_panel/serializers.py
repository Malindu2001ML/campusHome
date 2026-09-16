from rest_framework import serializers
from .models import AuditLog
from properties.models import Property
from landlords.models import VerificationDocument
from authentication.models import User


class AuditLogSerializer(serializers.ModelSerializer):
    admin_name = serializers.CharField(
        source='admin.username',
        read_only=True
    )

    class Meta:
        model = AuditLog
        fields = [
            'id',
            'admin_name',
            'action',
            'description',
            'created_at',
        ]


class PropertyModerationSerializer(serializers.ModelSerializer):
    landlord_name = serializers.CharField(
        source='landlord.username',
        read_only=True
    )

    class Meta:
        model = Property
        fields = [
            'id',
            'landlord_name',
            'title',
            'location',
            'rent_price',
            'status',
            'created_at',
        ]


class DocumentModerationSerializer(serializers.ModelSerializer):
    landlord_name = serializers.CharField(
        source='landlord.username',
        read_only=True
    )

    class Meta:
        model = VerificationDocument
        fields = [
            'id',
            'landlord_name',
            'doc_type',
            'document',
            'is_approved',
            'uploaded_at',
        ]


class UserModerationSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = [
            'id',
            'username',
            'email',
            'role',
            'is_verified',
            'is_active',
        ]