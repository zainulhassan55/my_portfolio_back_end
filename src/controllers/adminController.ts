import { Request, Response } from 'express';
import Project from '../models/Project';
import Blog from '../models/Blog';
import Contact from '../models/Contact';
import File from '../models/File';
import User from '../models/User';

// Get dashboard statistics
export const getDashboardStats = async (req: Request, res: Response): Promise<void> => {
  try {
    // Get counts
    const totalProjects = await Project.countDocuments();
    const totalBlogPosts = await Blog.countDocuments();
    const totalContacts = await Contact.countDocuments();
    const totalFiles = await File.countDocuments();
    const totalUsers = await User.countDocuments();

    // Get recent activities
    const recentProjects = await Project.find()
      .sort({ createdAt: -1 })
      .limit(5)
      .select('title status createdAt');

    const recentBlogPosts = await Blog.find()
      .sort({ createdAt: -1 })
      .limit(5)
      .select('title status createdAt');

    const recentContacts = await Contact.find()
      .sort({ createdAt: -1 })
      .limit(5)
      .select('name email subject createdAt');

    const recentFiles = await File.find()
      .sort({ createdAt: -1 })
      .limit(5)
      .select('originalName category size createdAt');

    // Get file statistics by category
    const fileStats = await File.aggregate([
      {
        $group: {
          _id: '$category',
          count: { $sum: 1 },
          totalSize: { $sum: '$size' }
        }
      },
      {
        $project: {
          category: '$_id',
          count: 1,
          totalSize: 1,
          _id: 0
        }
      }
    ]);

    // Get monthly statistics for the current year
    const currentYear = new Date().getFullYear();
    const monthlyStats = await Promise.all([
      Project.aggregate([
        {
          $match: {
            createdAt: {
              $gte: new Date(currentYear, 0, 1),
              $lt: new Date(currentYear + 1, 0, 1)
            }
          }
        },
        {
          $group: {
            _id: { $month: '$createdAt' },
            count: { $sum: 1 }
          }
        },
        { $sort: { '_id': 1 } }
      ]),
      Blog.aggregate([
        {
          $match: {
            createdAt: {
              $gte: new Date(currentYear, 0, 1),
              $lt: new Date(currentYear + 1, 0, 1)
            }
          }
        },
        {
          $group: {
            _id: { $month: '$createdAt' },
            count: { $sum: 1 }
          }
        },
        { $sort: { '_id': 1 } }
      ]),
      Contact.aggregate([
        {
          $match: {
            createdAt: {
              $gte: new Date(currentYear, 0, 1),
              $lt: new Date(currentYear + 1, 0, 1)
            }
          }
        },
        {
          $group: {
            _id: { $month: '$createdAt' },
            count: { $sum: 1 }
          }
        },
        { $sort: { '_id': 1 } }
      ])
    ]);

    // Format monthly data
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const monthlyData = months.map((month, index) => {
      const monthIndex = index + 1;
      const projectCount = monthlyStats[0].find((item: any) => item._id === monthIndex)?.count || 0;
      const blogCount = monthlyStats[1].find((item: any) => item._id === monthIndex)?.count || 0;
      const contactCount = monthlyStats[2].find((item: any) => item._id === monthIndex)?.count || 0;

      return {
        month,
        projects: projectCount,
        blogs: blogCount,
        contacts: contactCount
      };
    });

    // Get storage usage
    const totalStorageUsed = await File.aggregate([
      {
        $group: {
          _id: null,
          totalSize: { $sum: '$size' }
        }
      }
    ]);

    const storageUsed = totalStorageUsed[0]?.totalSize || 0;
    const storageUsedMB = Math.round((storageUsed / (1024 * 1024)) * 100) / 100;

    res.status(200).json({
      success: true,
      data: {
        overview: {
          totalProjects,
          totalBlogPosts,
          totalContacts,
          totalFiles,
          totalUsers,
          storageUsedMB
        },
        recentActivities: {
          projects: recentProjects,
          blogPosts: recentBlogPosts,
          contacts: recentContacts,
          files: recentFiles
        },
        fileStatistics: fileStats,
        monthlyTrends: monthlyData
      }
    });
  } catch (error: any) {
    console.error('Get dashboard stats error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve dashboard statistics',
      error: error.message
    });
  }
};

// Get system health
export const getSystemHealth = async (req: Request, res: Response): Promise<void> => {
  try {
    const health = {
      status: 'healthy',
      timestamp: new Date().toISOString(),
      uptime: process.uptime(),
      memory: process.memoryUsage(),
      environment: process.env.NODE_ENV || 'development',
      version: process.version,
      platform: process.platform
    };

    res.status(200).json({
      success: true,
      data: health
    });
  } catch (error: any) {
    console.error('Get system health error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve system health',
      error: error.message
    });
  }
};

// Get user management data
export const getUserManagement = async (req: Request, res: Response): Promise<void> => {
  try {
    const { page = 1, limit = 10, search, role, status } = req.query;

    const query: any = {};

    // Filter by role
    if (role) {
      query.role = role;
    }

    // Filter by status
    if (status !== undefined) {
      query.isActive = status === 'active';
    }

    // Search in username and email
    if (search) {
      query.$or = [
        { username: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } }
      ];
    }

    const skip = (Number(page) - 1) * Number(limit);
    
    const users = await User.find(query)
      .select('-password')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(Number(limit));

    const total = await User.countDocuments(query);

    // Get role distribution
    const roleDistribution = await User.aggregate([
      {
        $group: {
          _id: '$role',
          count: { $sum: 1 }
        }
      }
    ]);

    res.status(200).json({
      success: true,
      data: {
        users,
        pagination: {
          currentPage: Number(page),
          totalPages: Math.ceil(total / Number(limit)),
          totalUsers: total,
          hasNextPage: Number(page) < Math.ceil(total / Number(limit)),
          hasPrevPage: Number(page) > 1
        },
        roleDistribution
      }
    });
  } catch (error: any) {
    console.error('Get user management error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve user management data',
      error: error.message
    });
  }
};

// Create new admin user
export const createAdminUser = async (req: Request, res: Response): Promise<void> => {
  try {
    // Only super-admin can create new admin users
    if ((req as any).user.role !== 'super-admin') {
      res.status(403).json({
        success: false,
        message: 'Only super-admin can create new admin users'
      });
      return;
    }

    const { username, email, password, role } = req.body;

    // Validation
    if (!username || !email || !password) {
      res.status(400).json({
        success: false,
        message: 'Username, email, and password are required'
      });
      return;
    }

    if (password.length < 8) {
      res.status(400).json({
        success: false,
        message: 'Password must be at least 8 characters long'
      });
      return;
    }

    // Check if user already exists
    const existingUser = await User.findOne({
      $or: [{ email }, { username }]
    });

    if (existingUser) {
      res.status(400).json({
        success: false,
        message: 'User with this email or username already exists'
      });
      return;
    }

    // Create new user
    const newUser = new User({
      username,
      email,
      password,
      role: role || 'admin'
    });

    await newUser.save();

    // Remove password from response
    const userResponse = newUser.toObject();
    if ('password' in userResponse) {
      delete (userResponse as any).password;
    }

    res.status(201).json({
      success: true,
      message: 'Admin user created successfully',
      data: { user: userResponse }
    });
  } catch (error: any) {
    console.error('Create admin user error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to create admin user',
      error: error.message
    });
  }
};

// Update admin user
export const updateAdminUser = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const { username, email, role, isActive } = req.body;

    // Only super-admin can update other users
    if ((req as any).user.role !== 'super-admin' && (req as any).user._id.toString() !== id) {
      res.status(403).json({
        success: false,
        message: 'You can only update your own profile'
      });
      return;
    }

    const user = await User.findById(id);
    
    if (!user) {
      res.status(404).json({
        success: false,
        message: 'User not found'
      });
      return;
    }

    // Prevent super-admin from changing their own role
    if ((req as any).user._id.toString() === id && role && role !== user.role) {
      res.status(400).json({
        success: false,
        message: 'You cannot change your own role'
      });
      return;
    }

    // Update fields
    if (username !== undefined) user.username = username;
    if (email !== undefined) user.email = email;
    if (role !== undefined && (req as any).user.role === 'super-admin') user.role = role;
    if (isActive !== undefined && (req as any).user.role === 'super-admin') user.isActive = isActive;

    await user.save();

    // Remove password from response
    const userResponse = user.toObject();
    if ('password' in userResponse) {
      delete (userResponse as any).password;
    }

    res.status(200).json({
      success: true,
      message: 'User updated successfully',
      data: { user: userResponse }
    });
  } catch (error: any) {
    console.error('Update admin user error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update user',
      error: error.message
    });
  }
};

// Delete admin user
export const deleteAdminUser = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;

    // Only super-admin can delete users
    if ((req as any).user.role !== 'super-admin') {
      res.status(403).json({
        success: false,
        message: 'Only super-admin can delete users'
      });
      return;
    }

    // Prevent super-admin from deleting themselves
    if ((req as any).user._id.toString() === id) {
      res.status(400).json({
        success: false,
        message: 'You cannot delete your own account'
      });
      return;
    }

    const user = await User.findById(id);
    
    if (!user) {
      res.status(404).json({
        success: false,
        message: 'User not found'
      });
      return;
    }

    await User.findByIdAndDelete(id);

    res.status(200).json({
      success: true,
      message: 'User deleted successfully'
    });
  } catch (error: any) {
    console.error('Delete admin user error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to delete user',
      error: error.message
    });
  }
};

// Get backup/export data
export const exportData = async (req: Request, res: Response): Promise<void> => {
  try {
    const { type } = req.query;

    let data: any = {};

    switch (type) {
      case 'projects':
        data.projects = await Project.find().sort({ createdAt: -1 });
        break;
      case 'blogs':
        data.blogs = await Blog.find().sort({ createdAt: -1 });
        break;
      case 'contacts':
        data.contacts = await Contact.find().sort({ createdAt: -1 });
        break;
      case 'files':
        data.files = await File.find().populate('uploadedBy', 'username email').sort({ createdAt: -1 });
        break;
      case 'all':
        data = {
          projects: await Project.find().sort({ createdAt: -1 }),
          blogs: await Blog.find().sort({ createdAt: -1 }),
          contacts: await Contact.find().sort({ createdAt: -1 }),
          files: await File.find().populate('uploadedBy', 'username email').sort({ createdAt: -1 })
        };
        break;
      default:
        res.status(400).json({
          success: false,
          message: 'Invalid export type. Use: projects, blogs, contacts, files, or all'
        });
        return;
    }

    res.status(200).json({
      success: true,
      message: `Data exported successfully`,
      data,
      exportedAt: new Date().toISOString()
    });
  } catch (error: any) {
    console.error('Export data error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to export data',
      error: error.message
    });
  }
};
