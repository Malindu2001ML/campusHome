from rest_framework import serializers
from .models import RoommateProfile


class RoommateProfileSerializer(serializers.ModelSerializer):
    student = serializers.SerializerMethodField()
    match_score = serializers.IntegerField(read_only=True, required=False)

    class Meta:
        model = RoommateProfile
        fields = [
            'id',
            'student',
            'is_visible',
            'campus',
            'course',
            'year_of_study',
            'budget_min',
            'budget_max',
            'sleep_time',
            'study_habit',
            'cleanliness',
            'is_smoker',
            'created_at',
            'match_score',
        ]

    def get_student(self, obj):
        return {
            "id": obj.student.id,
            "first_name": obj.student.first_name,
            "last_name": obj.student.last_name,
            "username": obj.student.username
        }