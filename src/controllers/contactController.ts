import { Request, Response } from 'express';
import Contact from '../models/Contact';
import { sendContactEmail } from '../utils/emailService';

// @desc    Submit contact form
// @route   POST /api/contact
// @access  Public
export const submitContact = async (req: Request, res: Response): Promise<void> => {
  try {
    const { name, email, subject, message } = req.body;

    // Basic spam protection
    const spamKeywords = ['casino', 'viagra', 'loan', 'credit', 'debt'];
    const isSpam = spamKeywords.some(keyword => 
      message.toLowerCase().includes(keyword) || 
      subject.toLowerCase().includes(keyword)
    );

    // Create contact record
    const contact = await Contact.create({
      name,
      email,
      subject,
      message,
      status: isSpam ? 'spam' : 'pending',
      ipAddress: req.ip,
      userAgent: req.get('User-Agent')
    });

    // Send email notification if not spam
    if (!isSpam) {
      try {
        await sendContactEmail({
          name,
          email,
          subject,
          message
        });
      } catch (emailError) {
        console.error('Email sending failed:', emailError);
        // Don't fail the request if email fails
      }
    }

    res.status(201).json({
      success: true,
      message: 'Thank you for your message! I will get back to you soon.',
      data: {
        id: contact._id,
        status: contact.status
      }
    });
  } catch (error: any) {
    if (error.name === 'ValidationError') {
      const messages = Object.values(error.errors).map((err: any) => err.message);
      res.status(400).json({
        success: false,
        error: messages.join(', ')
      });
      return;
    }

    res.status(500).json({
      success: false,
      error: 'Server Error'
    });
  }
};

// @desc    Get all contact messages (admin)
// @route   GET /api/contact
// @access  Private
export const getContacts = async (req: Request, res: Response): Promise<void> => {
  try {
    const { 
      status, 
      limit = 20, 
      page = 1,
      sort = '-createdAt'
    } = req.query;

    // Build query
    const query: any = {};
    
    if (status) {
      query.status = status;
    }

    // Pagination
    const pageNum = parseInt(page as string);
    const limitNum = parseInt(limit as string);
    const skip = (pageNum - 1) * limitNum;

    // Execute query
    const contacts = await Contact.find(query)
      .sort(sort as string)
      .limit(limitNum)
      .skip(skip)
      .select('-__v')
      .lean();

    // Get total count for pagination
    const total = await Contact.countDocuments(query);

    res.status(200).json({
      success: true,
      count: contacts.length,
      total,
      pagination: {
        page: pageNum,
        limit: limitNum,
        pages: Math.ceil(total / limitNum)
      },
      data: contacts
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Server Error'
    });
  }
};

// @desc    Get single contact message
// @route   GET /api/contact/:id
// @access  Private
export const getContact = async (req: Request, res: Response): Promise<void> => {
  try {
    const contact = await Contact.findById(req.params.id).select('-__v').lean();

    if (!contact) {
      res.status(404).json({
        success: false,
        error: 'Contact message not found'
      });
      return;
    }

    // Mark as read if status is pending
    if (contact.status === 'pending') {
      await Contact.findByIdAndUpdate(req.params.id, { status: 'read' });
    }

    res.status(200).json({
      success: true,
      data: contact
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Server Error'
    });
  }
};

// @desc    Update contact status
// @route   PUT /api/contact/:id
// @access  Private
export const updateContactStatus = async (req: Request, res: Response): Promise<void> => {
  try {
    const { status } = req.body;

    if (!['pending', 'read', 'replied', 'spam'].includes(status)) {
      res.status(400).json({
        success: false,
        error: 'Invalid status'
      });
      return;
    }

    const contact = await Contact.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true, runValidators: true }
    ).select('-__v');

    if (!contact) {
      res.status(404).json({
        success: false,
        error: 'Contact message not found'
      });
      return;
    }

    res.status(200).json({
      success: true,
      data: contact
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Server Error'
    });
  }
};

// @desc    Delete contact message
// @route   DELETE /api/contact/:id
// @access  Private
export const deleteContact = async (req: Request, res: Response): Promise<void> => {
  try {
    const contact = await Contact.findByIdAndDelete(req.params.id);

    if (!contact) {
      res.status(404).json({
        success: false,
        error: 'Contact message not found'
      });
      return;
    }

    res.status(200).json({
      success: true,
      data: {}
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Server Error'
    });
  }
};

// @desc    Get contact statistics
// @route   GET /api/contact/stats
// @access  Private
export const getContactStats = async (req: Request, res: Response): Promise<void> => {
  try {
    const stats = await Contact.aggregate([
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 }
        }
      }
    ]);

    const totalContacts = await Contact.countDocuments();
    const recentContacts = await Contact.countDocuments({
      createdAt: { $gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) }
    });

    res.status(200).json({
      success: true,
      data: {
        total: totalContacts,
        recent: recentContacts,
        byStatus: stats
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Server Error'
    });
  }
}; 