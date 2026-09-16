from rest_framework import serializers
from django.contrib.auth.password_validation import validate_password
from .models import User


class RegisterSerializer(serializers.ModelSerializer):
    password = serializers.CharField(
        write_only=True,
        validators=[validate_password]
    )
    confirm_password = serializers.CharField(write_only=True)

    class Meta:
        model = User
        fields = [
            'username',
            'email',
            'password',
            'confirm_password',
            'role',
            'mobile',
        ]

    def validate(self, data):
        # Password match check
        if data['password'] != data['confirm_password']:
            raise serializers.ValidationError(
                {'password': 'Passwords do not match'}
            )

        # Student email check
        if data['role'] == 'student':
            if not data['email'].endswith('@kdu.ac.lk'):
                raise serializers.ValidationError(
                    {'email': 'Student email must be @kdu.ac.lk'}
                )
        return data

    def create(self, validated_data):
       
        validated_data.pop('confirm_password')

        user = User.objects.create_user(
            username=validated_data['username'],
            email=validated_data['email'],
            password=validated_data['password'],
            role=validated_data['role'],
            mobile=validated_data['mobile'],
        )
        return user


class UserSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = [
            'id',
            'username',
            'email',
            'role',
            'mobile',
            'is_verified',
        ]