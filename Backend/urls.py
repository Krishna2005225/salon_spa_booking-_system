"""
URL routing for the Salon & Spa Booking System.
REST API endpoints live under /api/; the frontend HTML pages
are served from the project root.
"""
from django.urls import path
from django.views.generic import TemplateView
from django.conf import settings
from django.conf.urls.static import static
from . import views

frontend_view = TemplateView.as_view(template_name="index.html")

urlpatterns = [
    # ---- Customer ----
    path("api/customers/add/", views.customer_add),
    path("api/customers/", views.customer_list),
    path("api/customers/update/<int:pk>/", views.customer_update),
    path("api/customers/delete/<int:pk>/", views.customer_delete),
    path("api/customers/login/", views.customer_login),

    # ---- Service ----
    path("api/services/add/", views.service_add),
    path("api/services/", views.service_list),
    path("api/services/update/<int:pk>/", views.service_update),
    path("api/services/delete/<int:pk>/", views.service_delete),

    # ---- Stylist ----
    path("api/stylists/add/", views.stylist_add),
    path("api/stylists/", views.stylist_list),
    path("api/stylists/update/<int:pk>/", views.stylist_update),
    path("api/stylists/delete/<int:pk>/", views.stylist_delete),

    # ---- Appointment ----
    path("api/appointments/add/", views.appointment_add),
    path("api/appointments/", views.appointment_list),
    path("api/appointments/update/<int:pk>/", views.appointment_update),
    path("api/appointments/delete/<int:pk>/", views.appointment_delete),

    # ---- Payment ----
    path("api/payments/add/", views.payment_add),
    path("api/payments/", views.payment_list),
    path("api/payments/update/<int:pk>/", views.payment_update),
    path("api/payments/delete/<int:pk>/", views.payment_delete),

    # ---- Admin + seed ----
    path("api/admin/login/", views.admin_login),
    path("api/seed/", views.seed_data),

    # ---- Frontend HTML pages ----
    path("", frontend_view),
    path("login.html", TemplateView.as_view(template_name="login.html")),
    path("register.html", TemplateView.as_view(template_name="register.html")),
    path("services.html", TemplateView.as_view(template_name="services.html")),
    path("stylists.html", TemplateView.as_view(template_name="stylists.html")),
    path("booking.html", TemplateView.as_view(template_name="booking.html")),
    path("payment.html", TemplateView.as_view(template_name="payment.html")),
    path("customer_dashboard.html", TemplateView.as_view(template_name="customer_dashboard.html")),
    path("admin_dashboard.html", TemplateView.as_view(template_name="admin_dashboard.html")),
]

if settings.DEBUG:
    urlpatterns += static(settings.STATIC_URL, document_root=settings.BASE_DIR / "Frontend")
