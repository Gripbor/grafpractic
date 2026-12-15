from django.urls import path

from . import views

urlpatterns = [
    path('', views.index, name='index'),
    path('cotalog/', views.cotalog, name='cotalog'),
    path('color/', views.color, name='color'),
    path('info/', views.info, name='info'),
]
