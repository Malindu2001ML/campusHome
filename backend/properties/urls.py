from django.urls import path
from . import views

urlpatterns = [
    path('', views.PropertyListView.as_view(), name='property-list'),
    path('<int:pk>/', views.PropertyDetailView.as_view(), name='property-detail'),
    path('create/', views.PropertyCreateView.as_view(), name='property-create'),
    path('<int:pk>/images/', views.PropertyImageUploadView.as_view(), name='property-images'),
]