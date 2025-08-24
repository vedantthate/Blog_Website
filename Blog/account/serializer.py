from rest_framework import serializers
from django.contrib.auth.models import User
import re
from django.contrib.auth import authenticate
from rest_framework_simplejwt.tokens import RefreshToken
from home.models import Blog
from django.core.mail import EmailMultiAlternatives
from django.conf import settings
from django.template.loader import render_to_string
from django.conf import settings


class Registerserializer(serializers.Serializer):
    firstname = serializers.CharField()
    lastname= serializers.CharField()
    username = serializers.CharField()
    email = serializers.EmailField()
    password = serializers.CharField()
    password2 = serializers.CharField(write_only=True)
    
    
    def validate(self,data):
        if data['username']:
            if User.objects.filter(username=data['username']).exists():
                raise serializers.ValidationError({"username":"username already taken"})
            
        if data['email']:
            if User.objects.filter(email=data['email']).exists():
                raise serializers.ValidationError({"email":"email already taken"})
            
        if data['password'] and data['password2']:
            pattern = r'^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@#$%^&+=!]).{8,}$'
            password = data['password']
            if not re.match(pattern,password):
                raise serializers.ValidationError({"password": "Password must contain at least one uppercase letter, one lowercase letter, one digit, one special character, and be at least 8 characters long."})
            
        if data['password'] !=data['password2']:
            raise serializers.ValidationError({"password2":"passwords do not match"})
        
        
        return data
    
    def create(self,validated_data):
        user = User.objects.create(
            first_name=validated_data['firstname'],
            last_name=validated_data['lastname'],
            username=validated_data['username'].lower(),
            email=validated_data['email'],
                )
        user.set_password(validated_data['password'])
        user.save()
        return user
    


class Loginserailizer(serializers.Serializer):
    username = serializers.CharField()
    password= serializers.CharField()
    
    
    def validate(self, data):
        if data['username']:
            if not User.objects.filter(username=data['username']).exists():
                raise serializers.ValidationError({"username":"username does not exist"})
        return data
            
            
    def get_tokens_for_user(self,data):
        user = authenticate(username=data['username'],password=data['password'])
        if not user:
            return {
                "status":False,
                "data":{},
                "message":"Invalid username or password"
                }

        refresh = RefreshToken.for_user(user)
        user_data = {
            "id": user.id,
            "username": user.username,
            "email": user.email,
            "first_name": user.first_name,
            "last_name": user.last_name,
        }
        return {
            "status": True,
            "data":{
                "token":{
                    'refresh': str(refresh),
                    'access': str(refresh.access_token)
                    },
                "user":user_data
                },
            "message":"login successfull!!!",
        }
    
    
    
class Userserilizer(serializers.ModelSerializer):
    
    class Meta:
        model = User
        fields = ['id', 'first_name', 'last_name', 'username']
        

    
class LatestBlogSerializer(serializers.ModelSerializer):
    class Meta:
        model = Blog
        fields= ['uid', 'title', 'created_at']
        
        
        
class ProfileSerializer(serializers.ModelSerializer):
    blogs_count = serializers.SerializerMethodField()
    total_likes = serializers.SerializerMethodField()
    total_comments = serializers.SerializerMethodField()
    latest_blog = serializers.SerializerMethodField()

    class Meta:
        model = User
        fields = [
            'id', 'first_name', 'last_name', 'username', 'email', 'date_joined',
            'blogs_count', 'total_likes', 'total_comments', 'latest_blog'
        ]
        
        
    def get_blogs_count(self, obj):
        return obj.blogs.count()
    
    def get_total_likes(self, obj):
        return sum(blog.likes_count for blog in obj.blogs.all())

    def get_total_comments(self, obj):
        return sum(blog.comments_count for blog in obj.blogs.all())

    def get_latest_blog(self, obj):
        latest = obj.blogs.order_by('-created_at').first()
        if latest:
            return LatestBlogSerializer(latest).data
        return None




# class UserBlogSerializer(serializers.ModelSerializer):
    
#     class Meta:
#         model = Blog
#         fields = '__all__'














class NewsletterSerializer(serializers.Serializer):
    email = serializers.EmailField()
    
    def send_email_user(self,Validate_data):
        email = Validate_data.get('email')
        subject = "Welcome to Our Newsletter"
        
        # Context for the template
        context = {
            'email': email,
            'base_url': settings.BASE_URL,
            'facebook_url': settings.FACEBOOK_URL,
            'twitter_url': settings.TWITTER_URL,
            'instagram_url': settings.INSTAGRAM_URL,
            'linkedin_url': settings.LINKEDIN_URL,
            'physical_address': getattr(settings, 'PHYSICAL_ADDRESS', '123 Main St, City, Country'),
        }
        
        html_content = render_to_string('newsletter_welcome.html', context)
        
       
        msg = EmailMultiAlternatives(
            subject=subject,
            body="Thanks for subscribing to our newsletter. 🎉",  
            from_email=settings.EMAIL_HOST_USER,
            to=[email],
        )
        msg.attach_alternative(html_content, "text/html")
        msg.send()
        
        return email