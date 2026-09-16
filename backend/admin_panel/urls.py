from django.urls import path
from .views import (
    AdminPropertyListView,
    AdminPropertyApprovalView,
    AdminDocumentListView,
    AdminDocumentApprovalView,
    AdminUserListView,
    AdminUserBanView,
    AdminAuditLogView,
)

urlpatterns = [
    # Properties
    path('properties/', AdminPropertyListView.as_view(), name='admin-property-list'),
    path('properties/<int:pk>/action/', AdminPropertyApprovalView.as_view(), name='admin-property-approval'),

    # Documents
    path('documents/', AdminDocumentListView.as_view(), name='admin-document-list'),
    path('documents/<int:pk>/action/', AdminDocumentApprovalView.as_view(), name='admin-document-approval'),

    # Users
    path('users/', AdminUserListView.as_view(), name='admin-user-list'),
    path('users/<int:pk>/action/', AdminUserBanView.as_view(), name='admin-user-ban'),

    # Audit Logs
    path('audit-logs/', AdminAuditLogView.as_view(), name='admin-audit-logs'),
]