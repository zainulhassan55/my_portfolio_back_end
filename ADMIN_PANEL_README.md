# 🚀 Portfolio Admin Panel

A secure, feature-rich admin panel for managing your portfolio website. Built with Node.js, Express, TypeScript, and React.

## ✨ Features

### 🔐 **Security Features**
- JWT-based authentication with secure token handling
- Role-based access control (Admin & Super-Admin)
- Password hashing with bcrypt
- Rate limiting for API endpoints
- Input validation and sanitization
- CORS protection
- Helmet.js security headers

### 📊 **Dashboard & Analytics**
- Real-time statistics overview
- Recent activities tracking
- File storage analytics
- Monthly trends visualization
- System health monitoring

### 📁 **File Management**
- Upload CV, project images, blog images, and other files
- Support for multiple file formats (images, documents, archives)
- File categorization and tagging
- Search and filter functionality
- File metadata management
- Secure file storage with access control

### 👥 **User Management**
- Admin user creation and management
- Role assignment and permissions
- User activity tracking
- Account status management

### 📝 **Content Management**
- Project management
- Blog post management
- Contact message handling
- Data export functionality

## 🛠️ Installation & Setup

### Prerequisites
- Node.js (v16 or higher)
- MongoDB (v4.4 or higher)
- npm or yarn

### 1. Clone and Install Dependencies
```bash
cd my_portfolio_back_end
npm install
```

### 2. Environment Configuration
Copy the environment example file and configure it:
```bash
cp env.example .env
```

Edit `.env` with your configuration:
```env
# Server Configuration
PORT=5000
NODE_ENV=development

# MongoDB Connection
MONGODB_URI=mongodb://localhost:27017/portfolio_db

# JWT Configuration
JWT_SECRET=your-super-secret-jwt-key-here-make-it-long-and-random

# Security
CORS_ORIGIN=http://localhost:3000

# File Upload
MAX_FILE_SIZE=10485760
UPLOAD_PATH=./uploads

# Admin Default User
DEFAULT_ADMIN_USERNAME=admin
DEFAULT_ADMIN_EMAIL=admin@yourdomain.com
DEFAULT_ADMIN_PASSWORD=admin123456
DEFAULT_ADMIN_ROLE=super-admin
```

### 3. Create Initial Admin User
```bash
npm run setup
```

This will create your first super-admin user with the credentials from your `.env` file.

### 4. Start the Server
```bash
# Development
npm run dev

# Production
npm run build
npm start
```

## 🔑 **Authentication & Access**

### **Login**
- Navigate to `/login` in your frontend
- Use the credentials created by the setup script
- JWT tokens are automatically managed

### **Roles & Permissions**
- **Super-Admin**: Full access to all features including user management
- **Admin**: Access to dashboard, file management, and content management

### **Security Best Practices**
- Change default admin credentials after first login
- Use strong, unique JWT secrets
- Regularly rotate admin passwords
- Monitor login attempts and system logs

## 📁 **File Upload System**

### **Supported File Types**
- **Images**: JPG, PNG, GIF, WebP, SVG
- **Documents**: PDF, DOC, DOCX, TXT
- **Archives**: ZIP, RAR

### **File Categories**
- `cv` - Resume/CV documents
- `project-image` - Project screenshots and images
- `blog-image` - Blog post images
- `profile-image` - Profile and avatar images
- `other` - Miscellaneous files

### **File Management Features**
- Drag & drop upload interface
- Bulk file uploads (up to 5 files)
- File search and filtering
- Category-based organization
- File metadata editing
- Secure file storage

## 🚀 **API Endpoints**

### **Authentication**
- `POST /api/auth/login` - User login
- `POST /api/auth/logout` - User logout
- `GET /api/auth/profile` - Get user profile
- `PUT /api/auth/profile` - Update profile
- `PUT /api/auth/change-password` - Change password

### **Admin Dashboard**
- `GET /api/admin/dashboard` - Dashboard statistics
- `GET /api/admin/system-health` - System health check

### **File Management**
- `POST /api/admin/files/upload` - Upload single file
- `POST /api/admin/files/upload-multiple` - Upload multiple files
- `GET /api/admin/files` - Get all files
- `GET /api/admin/files/:id` - Get specific file
- `PUT /api/admin/files/:id` - Update file metadata
- `DELETE /api/admin/files/:id` - Delete file
- `GET /api/admin/files/:id/download` - Download file

### **User Management**
- `GET /api/admin/users` - Get all users
- `POST /api/admin/users` - Create new user
- `PUT /api/admin/users/:id` - Update user
- `DELETE /api/admin/users/:id` - Delete user

## 🎨 **Frontend Integration**

### **Admin Panel Routes**
- `/login` - Authentication page
- `/admin` - Main admin dashboard (protected)

### **Key Components**
- **Dashboard**: Overview statistics and recent activities
- **File Management**: Upload, organize, and manage files
- **User Management**: Admin user administration
- **Content Management**: Projects, blogs, and contacts
- **Settings**: System configuration

## 🔧 **Customization**

### **Adding New File Categories**
1. Update the File model in `src/models/File.ts`
2. Modify the file upload controller
3. Update the frontend category selector

### **Extending User Roles**
1. Modify the User model in `src/models/User.ts`
2. Update middleware permissions
3. Adjust frontend role-based UI

### **Adding New Admin Features**
1. Create new controllers in `src/controllers/`
2. Add routes in `src/routes/admin.ts`
3. Implement frontend components

## 🚨 **Security Considerations**

### **Production Deployment**
- Use HTTPS in production
- Set strong JWT secrets
- Configure proper CORS origins
- Enable rate limiting
- Use environment-specific configurations
- Regular security updates

### **File Upload Security**
- File type validation
- File size limits
- Malware scanning (recommended)
- Secure file storage paths
- Access control enforcement

## 📊 **Monitoring & Maintenance**

### **Health Checks**
- System uptime monitoring
- Memory usage tracking
- Database connection status
- File storage monitoring

### **Logging**
- Authentication attempts
- File operations
- User actions
- System errors

## 🆘 **Troubleshooting**

### **Common Issues**

1. **JWT Token Expired**
   - Tokens expire after 24 hours
   - Re-authenticate to get new token

2. **File Upload Fails**
   - Check file size limits (10MB max)
   - Verify file type is supported
   - Ensure upload directory has write permissions

3. **Database Connection Issues**
   - Verify MongoDB is running
   - Check connection string in `.env`
   - Ensure network connectivity

4. **Authentication Errors**
   - Verify admin user exists
   - Check password strength requirements
   - Ensure JWT_SECRET is set

### **Support**
For additional support or feature requests, please refer to the main project documentation or create an issue in the project repository.

## 📈 **Future Enhancements**

- [ ] Two-factor authentication (2FA)
- [ ] Advanced file versioning
- [ ] Automated backup systems
- [ ] Real-time notifications
- [ ] Advanced analytics dashboard
- [ ] API rate limiting dashboard
- [ ] Bulk operations for files
- [ ] File sharing and collaboration features

---

**⚠️ Important**: This admin panel provides powerful administrative capabilities. Always follow security best practices and regularly update dependencies to maintain security.
