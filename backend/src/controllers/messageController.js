import prisma from '../config/database.js';
import * as evolutionService from '../services/evolutionService.js';

export async function listMessages(req, res, next) {
  try {
    const {
      instanceId,
      contactId,
      page = 1,
      limit = 50,
      direction,
      startDate,
      endDate
    } = req.query;

    const where = {
      instance: { userId: req.user.id },
      ...(instanceId && { instanceId }),
      ...(contactId && { contactId }),
      ...(direction && { direction }),
      ...(startDate && { createdAt: { gte: new Date(startDate) } }),
      ...(endDate && { createdAt: { lte: new Date(endDate) } })
    };

    const messages = await prisma.message.findMany({
      where,
      include: {
        contact: {
          select: {
            id: true,
            name: true,
            phone: true
          }
        }
      },
      orderBy: { createdAt: 'desc' },
      skip: (parseInt(page) - 1) * parseInt(limit),
      take: parseInt(limit)
    });

    const total = await prisma.message.count({ where });

    res.json({
      success: true,
      data: {
        messages,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          pages: Math.ceil(total / parseInt(limit))
        }
      }
    });
  } catch (error) {
    next(error);
  }
}

export async function sendMessage(req, res, next) {
  try {
    const { instanceId, contactId, content, messageType, mediaUrl } = req.body;

    const instance = await prisma.instance.findFirst({
      where: {
        id: instanceId,
        userId: req.user.id
      }
    });

    if (!instance) {
      return res.status(404).json({
        success: false,
        message: 'Instance not found or not connected'
      });
    }

    if (instance.status !== 'connected') {
      return res.status(400).json({
        success: false,
        message: 'Instance is not connected'
      });
    }

    let contact;

    if (contactId) {
      contact = await prisma.contact.findFirst({
        where: {
          id: contactId,
          userId: req.user.id
        }
      });
    }

    if (!contact) {
      return res.status(404).json({
        success: false,
        message: 'Contact not found'
      });
    }

    let result;

    if (messageType === 'media' && mediaUrl) {
      result = await evolutionService.sendMediaMessage(
        instance.evolutionInstance,
        contact.phone,
        mediaUrl,
        content
      );
    } else {
      result = await evolutionService.sendMessageWithTyping(
        instance.evolutionInstance,
        contact.phone,
        content,
        instance.typingSimulator
      );
    }

    const message = await prisma.message.create({
      data: {
        instanceId,
        contactId: contact.id,
        direction: 'outgoing',
        content,
        messageId: result.key?.id,
        status: 'sent',
        messageType: messageType || 'text',
        mediaUrl
      }
    });

    await prisma.contact.update({
      where: { id: contact.id },
      data: {
        totalMessages: { increment: 1 },
        lastMessageAt: new Date()
      }
    });

    res.json({
      success: true,
      message: 'Message sent',
      data: message
    });
  } catch (error) {
    next(error);
  }
}

export async function getConversation(req, res, next) {
  try {
    const { contactId } = req.params;
    const { page = 1, limit = 50 } = req.query;

    const contact = await prisma.contact.findFirst({
      where: {
        id: contactId,
        userId: req.user.id
      }
    });

    if (!contact) {
      return res.status(404).json({
        success: false,
        message: 'Contact not found'
      });
    }

    const messages = await prisma.message.findMany({
      where: { contactId },
      orderBy: { createdAt: 'desc' },
      skip: (parseInt(page) - 1) * parseInt(limit),
      take: parseInt(limit)
    });

    const total = await prisma.message.count({ where: { contactId } });

    res.json({
      success: true,
      data: {
        contact,
        messages: messages.reverse(),
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          pages: Math.ceil(total / parseInt(limit))
        }
      }
    });
  } catch (error) {
    next(error);
  }
}

export async function getMessageStats(req, res, next) {
  try {
    const { instanceId, startDate, endDate } = req.query;

    const where = {
      instance: { userId: req.user.id },
      ...(instanceId && { instanceId }),
      ...(startDate && { createdAt: { gte: new Date(startDate) } }),
      ...(endDate && { createdAt: { lte: new Date(endDate) } })
    };

    const stats = await prisma.message.groupBy({
      by: ['direction', 'messageType'],
      where,
      _count: true
    });

    const totalMessages = await prisma.message.count({ where });
    const aiGenerated = await prisma.message.count({
      where: { ...where, isAIGenerated: true }
    });

    res.json({
      success: true,
      data: {
        total: totalMessages,
        byDirection: stats.filter(s => s.direction === 'incoming').reduce((acc, s) => acc + s._count, 0),
        byDirectionSent: stats.filter(s => s.direction === 'outgoing').reduce((acc, s) => acc + s._count, 0),
        byType: stats.reduce((acc, s) => {
          acc[s.messageType] = (acc[s.messageType] || 0) + s._count;
          return acc;
        }, {}),
        aiGenerated
      }
    });
  } catch (error) {
    next(error);
  }
}
