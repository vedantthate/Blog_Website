from home.models import Blog,Category
from rest_framework.decorators import APIView,api_view
from home.serializer import Blogserializer, CategorySerializer, StatSerializer
from rest_framework.response import Response
from rest_framework import status
from rest_framework_simplejwt.authentication import JWTAuthentication
from rest_framework.permissions import IsAuthenticated
from django.db.models import Q
from django.core.paginator import Paginator
from django.db.models import Count


class ViewBlogAPI(APIView):
    permission_classes = [IsAuthenticated]
    authentication_classes = [JWTAuthentication]
    
    def get(self,request, uid):
        try:
            blog = Blog.objects.get(uid=uid)
            serializer = Blogserializer(blog)
            return Response({
                "data":serializer.data
                })
        except Exception as e:
            print(e)
            return Response({
                    "status":False,
                    "data":{},
                    "message":"Blog not found"
                },status=status.HTTP_400_BAD_REQUEST)


class BlogApiView(APIView):
    permission_classes = [IsAuthenticated]
    authentication_classes = [JWTAuthentication]
    
    def get(self,request):
        try:
            obj = Blog.objects.filter(user = request.user)

            if request.GET.get('search'):
                search = request.GET.get('search')
                obj = obj.filter(Q(title__icontains=search) | Q(blog_text__icontains=search))
                
            serializer = Blogserializer(obj, many=True)
            return Response({
                "data":serializer.data
                })
        except Exception as e:
            return Response({
                    "status":False,
                    "data":{},
                    "message":"something went wrong"
                },status=status.HTTP_400_BAD_REQUEST)
    
    def post(self,request):
        try:
            data=request.data
            serializer = Blogserializer(data=data)
            # data['user']=request.user.id
            if not serializer.is_valid():
                return Response({
                    "status":False,
                    "data":serializer.errors,
                    "message":"something went wrong"
                },status=status.HTTP_400_BAD_REQUEST)
            serializer.save(user=request.user)
            return Response({
                "status":True,
                "data":serializer.data
                },status=status.HTTP_200_OK)   
        except Exception as e:
            print(e)
            return Response({
                    "status":False,
                    "data":{},
                    "message":"something went wrong"
                },status=status.HTTP_400_BAD_REQUEST)
            
            
    def patch(self,request):
        try:
            data = request.data
            blog = Blog.objects.filter(uid=data.get('uid'))
            
            if not blog.exists():
                return Response({
                    "status":False,
                    "data":{},
                    "message":"invalid uid"
                },status=status.HTTP_400_BAD_REQUEST)
            
            if request.user != blog[0].user:
                return Response({
                    "status":False,
                    "data":{},
                    "message":"You are not a authorized user"
                },status=status.HTTP_400_BAD_REQUEST)
            
            serializer = Blogserializer(blog[0],data=data,partial=True)
            if not serializer.is_valid():
                return Response({
                    "status":False,
                    "data":serializer.errors,
                    "message":"something went wrong"
                },status=status.HTTP_400_BAD_REQUEST)
            serializer.save()
            return Response({'message':'Updated patch Seccussfully!!!!!',
                             "data":serializer.data
                            },status=status.HTTP_200_OK)
        except Exception as e:
            return Response({   
                    "status":False,
                    "data":{},
                    "message":"something went wrong"
                },status=status.HTTP_400_BAD_REQUEST)
            
            
    def delete(self,request,uid):
        try:
            blog = Blog.objects.filter(uid=uid)
            
            if not blog.exists():
                return Response({
                    "status":False,
                    "data":{},
                    "message":"invalid uid"
                },status=status.HTTP_400_BAD_REQUEST)
                
            if request.user != blog[0].user:
                return Response({
                    "status":False,
                    "data":{},
                    "message":"invalid uid"
                },status=status.HTTP_400_BAD_REQUEST)
            blog[0].delete()
            return Response({'message':'Data Delated Seccussfully!!!!!',
                             "data":{}
                            },status=status.HTTP_200_OK)
        except Exception as e:
            print(e)
            return Response({   
                    "status":False,
                    "data":{},
                    "message":"something went wrong"
                },status=status.HTTP_400_BAD_REQUEST)
            
            
            

#get all blogs
@api_view(['GET'])            
def get_data(request):
        try:
            obj = Blog.objects.all()
            if request.GET.get('search'):
                search = request.GET.get('search')
                obj = obj.filter(Q(title__icontains=search) | Q(blog_text__icontains=search))
            page_number = request.GET.get('page',1)
            page_size = 15
            paginator = Paginator(obj,page_size)
            serializer = Blogserializer(paginator.page(page_number),many=True)
            return Response({
                "status":True,
                "data":serializer.data
                },status=status.HTTP_200_OK)   
        except Exception as e:
            return Response({
                    "status":False,
                    "data":{},
                    "message":"something went wrong"
                },status=status.HTTP_400_BAD_REQUEST)
            
            
#get active categories            
@api_view(['GET'])
def active_categories(request):
    try:
        obj = Category.objects.filter(is_active=True)
        serializer = CategorySerializer(obj,many=True)
        return Response({
                "status":True,
                "data":serializer.data
                },status=status.HTTP_200_OK) 
    except Exception as e:
        return Response({
                    "status":False,
                    "data":{},
                    "message":"something went wrong"
                },status=status.HTTP_400_BAD_REQUEST)
        
        
#get all categories        
@api_view(['GET'])
def all_categories(request):
    try:
        obj = Category.objects.annotate(blog_count=Count('blogs_category'))
        serializer = CategorySerializer(obj,many=True)
        return Response({
                "status":True,
                "data":serializer.data
                },status=status.HTTP_200_OK) 
    except Exception as e:
        print("ERROR in all_categories:", e)
        return Response({
                    "status":False,
                    "data":{},
                    "message":"something went wrong"
                },status=status.HTTP_400_BAD_REQUEST)
        

# get catogeries by blog        
@api_view(['GET'])
def blogs_by_category(request, category_id):
    try:
        blogs = Blog.objects.filter(category_id=category_id)
        print(blogs)
        serializer = Blogserializer(blogs, many=True)
        return Response({
            "status": True,
            "data": serializer.data
        }, status=status.HTTP_200_OK)
    except Exception as e:
        return Response({
            "status": False,
            "data": [],
            "message": "something went wrong"
        }, status=status.HTTP_400_BAD_REQUEST)
        

#get stats        
@api_view(['GET'])
def get_stats(request):
    try:
        data = request.data
        serializer = StatSerializer(data)
        return Response({
            "status": True,
            "data": serializer.data
        }, status=status.HTTP_200_OK)
    except Exception as e:
        print(e)
        return Response({
            "status": False,
            "data": [],
            "message": "something went wrong"
        }, status=status.HTTP_400_BAD_REQUEST)
        
        
    