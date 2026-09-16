from rest_framework import serializers
from .models import RoommateProfile


class RoommateProfileSerializer(serializers.ModelSerializer):
    student_name = serializers.CharField(
        source='student.username',
        read_only=True
    )

    class Meta:
        model = RoommateProfile
        fields = [
            'id',
            'student_name',
            'budget_min',
            'budget_max',
            'sleep_time',
            'study_habit',
            'cleanliness',
            'is_smoker',
            'created_at',
        ]