from django.db import models
from authentication.models import User


class RoommateProfile(models.Model):
    SLEEP_TIMES = [
        ('early', 'Early (before 10pm)'),
        ('late', 'Late (after 10pm)'),
    ]
    STUDY_HABITS = [
        ('quiet', 'Need Quiet'),
        ('flexible', 'Flexible'),
    ]
    CLEANLINESS = [
        ('neat', 'Very Neat'),
        ('moderate', 'Moderate'),
        ('relaxed', 'Relaxed'),
    ]

    student = models.OneToOneField(
        User,
        on_delete=models.CASCADE,
        related_name='roommate_profile'
    )
    is_visible = models.BooleanField(default=False)
    campus = models.CharField(max_length=100, default='KDU')
    course = models.CharField(max_length=100, default='General')
    year_of_study = models.IntegerField(default=1)
    budget_min = models.DecimalField(max_digits=10, decimal_places=2)
    budget_max = models.DecimalField(max_digits=10, decimal_places=2)
    sleep_time = models.CharField(max_length=10, choices=SLEEP_TIMES)
    study_habit = models.CharField(max_length=10, choices=STUDY_HABITS)
    cleanliness = models.CharField(max_length=10, choices=CLEANLINESS)
    is_smoker = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.student.username} - Roommate Profile"