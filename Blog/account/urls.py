from django.urls import path
from account.views import *
from rest_framework_simplejwt.views import TokenRefreshView

urlpatterns = [
    path('register/',RegisterViewAPI.as_view()),
    path('login/',LoginViewAPI.as_view()),
    path('profile/',ProfileViewAPI.as_view()),
    path('top-user/',TopUserViewAPI.as_view()),
    path('user/<int:user_id>/',GetUserById.as_view()),
    path('newsletter/subscribe/',NewsletterView.as_view()),
    # path('user/blogs/', UserBlogApiView.as_view()),
]

