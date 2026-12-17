from django.urls import path

from . import views

urlpatterns = [
    path('', views.index, name='index'),
    path('cotalog/', views.cotalog, name='cotalog'),
    path('cotalogchange/', views.cotalogchange, name='cotalogchange'),
    path('cotalograndom/', views.cotalograndom, name='cotalograndom'),
    path('color/', views.color, name='color'),
    path('info/', views.info, name='info'),
    path('info/<slug:slug>/', views.info_topic, name='info_topic'),
]
