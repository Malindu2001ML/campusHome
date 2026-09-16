from django.urls import path
from . import views

urlpatterns = [
    path('profile/', views.RoommateProfileView.as_view(), name='roommate-profile'),
    path('find/', views.RoommateMatchView.as_view(), name='roommate-match'),
]