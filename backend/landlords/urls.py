from django.urls import path
from . import views

urlpatterns = [
    path('profile/', views.LandlordProfileView.as_view(), name='landlord-profile'),
    path('properties/', views.LandlordPropertyView.as_view(), name='landlord-properties'),
    path('documents/', views.DocumentUploadView.as_view(), name='landlord-documents'),
]