from rest_framework.views import APIView
from rest_framework.response import Response
from .serializer import Registerserializer ,Loginserailizer, ProfileSerializer, NewsletterSerializer 
from rest_framework import status
from django.contrib.auth import authenticate
from rest_framework_simplejwt.authentication import JWTAuthentication
from rest_framework.permissions import IsAuthenticated
from django.contrib.auth.models import User
from django.db.models import Sum
from home.models import Blog



class RegisterViewAPI(APIView):
    def post(self, request):
        try:
            data = request.data
            serializer = Registerserializer(data=data)
            if not serializer.is_valid():
                return Response({
                    "status":False,
                    "data":serializer.errors,
                    "message":"Validation error"
                },status=status.HTTP_400_BAD_REQUEST)
            serializer.save()
            return Response({
                    "status": True,
                    "message": "User created successfully"
                    }, status=status.HTTP_201_CREATED)
        except Exception as e:
            print(e)
            return Response({
                    "status":False,
                    "data":{},
                    "message":"Validation error"
                },status=status.HTTP_400_BAD_REQUEST)
            
            
            
class LoginViewAPI(APIView):
    def post(self, request):
        try: 
            data = request.data
            serializer = Loginserailizer(data=data)
            if not serializer.is_valid():
                return Response({
                    "status":False,
                    "data":serializer.errors,
                    "message":"Invalid credentials"
                },status=status.HTTP_400_BAD_REQUEST)
            response=serializer.get_tokens_for_user(serializer.validated_data)
            if response['status'] is False:
                return Response(response, status=status.HTTP_401_UNAUTHORIZED)
            return Response(response,status=status.HTTP_200_OK)
        except Exception as e:
            print(e)
            return Response({
                    "status":False,
                    "data":{},
                    "message":"something went wrong"
                },status=status.HTTP_400_BAD_REQUEST)
            
            
            
class ProfileViewAPI(APIView):
    permission_classes=[IsAuthenticated]
    authentication_classes=[JWTAuthentication]
    def get(self,request):
        user = request.user
        
        serializer = ProfileSerializer(user)
        return Response({
            "data": serializer.data
        })
        

class TopUserViewAPI(APIView):
    def get(self,request):
        data = User.objects.annotate(total_likes=Sum('blogs__likes_count')).filter(total_likes__gte=10000)
        serializer = ProfileSerializer(data,many=True)
        return Response({
            "data": serializer.data
        })
        
        
class GetUserById(APIView):
    def get(self,request,user_id):
        try:
            data = User.objects.get(id=user_id)
            serializer = ProfileSerializer(data)
            return Response({
                "data":serializer.data
            })
        except Exception as e:
            return Response({
                    "status":False,
                    "data":{},
                    "message":"something went wrong"
                },status=status.HTTP_400_BAD_REQUEST)
            
            
            
# from home.serializer import Blogserializer            
# class UserBlogApiView(APIView):
#     permission_classes=[IsAuthenticated]
#     authentication_classes=[JWTAuthentication]
#     def get(self,request):
#         user = request.user
#         obj = Blog.objects.filter(user=user)
#         serializer = Blogserializer(obj, many=True)
#         return Response(serializer.data)
            

            
class NewsletterView(APIView):
    permission_classes=[IsAuthenticated]
    authentication_classes=[JWTAuthentication]
    
    def post(self,request):
        try:
            user_email = request.user.email  
            input_email = request.data.get("email")  

            if not input_email:
                return Response({
                    "status": False,
                    "message": "Email is required"
                }, status=status.HTTP_400_BAD_REQUEST)

            if user_email != input_email:
                return Response({
                    "status": False,
                    "message": "Provided email does not match logged-in user's email"
                }, status=status.HTTP_400_BAD_REQUEST)

            serializer = NewsletterSerializer(data={"email": input_email})
            if not serializer.is_valid():
                return Response({
                    "status": False,
                    "data": serializer.errors,
                    "message": "Invalid email format"
                }, status=status.HTTP_400_BAD_REQUEST)

            serializer.send_email_user(serializer.validated_data)

            return Response({
                "status": True,
                "message": "Subscription successful. Confirmation email sent!"
            }, status=status.HTTP_201_CREATED)
        except Exception as e:
            print(e)
            return Response({
                    "status":False,
                    "data":{},
                    "message":"something went wrong"
                },status=status.HTTP_400_BAD_REQUEST)
    
 