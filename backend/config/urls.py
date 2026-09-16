from django.contrib import admin
from django.urls import path, include
from django.conf import settings
from django.conf.urls.static import static

urlpatterns = [
    path('admin/', admin.site.urls),
    path('api/auth/', include('authentication.urls')),
    path('api/properties/', include('properties.urls')),
    path('api/landlord/', include('landlords.urls')),
    path('api/matching/', include('matching.urls')),
    path('api/admin-panel/', include('admin_panel.urls')),
    path('api/messaging/', include('messaging.urls')),
]


urlpatterns += static(
    settings.MEDIA_URL,
    document_root=settings.MEDIA_ROOT
)