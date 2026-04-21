import prisma from '../config/database.js';

export async function getDashboard(req, res, next) {
  try {
    const userId = req.user.id;

    const [
      instancesCount,
      contactsCount,
      messagesCount,
      recentMessages,
      aiRepliesCount,
      activeInstances
    ] = await Promise.all([
      prisma.instance.count({ where: { userId } }),
      prisma.contact.count({ where: { userId } }),
      prisma.message.count({
        where: { instance: { userId } }
      }),
      prisma.message.findMany({
        where: { instance: { userId } },
        orderBy: { createdAt: 'desc' },
        take: 10,
        include: {
          contact: {
            select: { name: true, phone: true }
          }
        }
      }),
      prisma.message.count({
        where: {
          instance: { userId },
          isAIGenerated: true
        }
      }),
      prisma.instance.count({
        where: { userId, status: 'connected' }
      })
    ]);

    const messagesLast7Days = await prisma.$queryRaw`
      SELECT DATE(createdAt) as date, COUNT(*) as count
      FROM Message
      WHERE createdAt >= datetime('now', '-7 days')
        AND instanceId IN (SELECT id FROM Instance WHERE userId = ${userId})
      GROUP BY DATE(createdAt)
      ORDER BY date ASC
    `;

    const topContacts = await prisma.contact.findMany({
      where: { userId },
      orderBy: { totalMessages: 'desc' },
      take: 10,
      select: {
        id: true,
        name: true,
        phone: true,
        totalMessages: true,
        lastMessageAt: true
      }
    });

    res.json({
      success: true,
      data: {
        stats: {
          instances: instancesCount,
          activeInstances,
          contacts: contactsCount,
          messages: messagesCount,
          aiReplies: aiRepliesCount
        },
        recentMessages,
        topContacts,
        messagesChart: messagesLast7Days
      }
    });
  } catch (error) {
    next(error);
  }
}

export async function getMessagesAnalytics(req, res, next) {
  try {
    const { instanceId, days = 30 } = req.query;

    const where = {
      instance: { userId: req.user.id },
      ...(instanceId && { instanceId }),
      createdAt: {
        gte: new Date(Date.now() - parseInt(days) * 24 * 60 * 60 * 1000)
      }
    };

    const [dailyStats, hourlyStats, topContacts] = await Promise.all([
      prisma.$queryRaw`
        SELECT
          DATE(createdAt) as date,
          SUM(CASE WHEN direction = 'incoming' THEN 1 ELSE 0 END) as received,
          SUM(CASE WHEN direction = 'outgoing' THEN 1 ELSE 0 END) as sent
        FROM Message
        WHERE createdAt >= datetime('now', '-${parseInt(days)} days')
          AND instanceId IN (SELECT id FROM Instance WHERE userId = ${req.user.id})
          ${instanceId ? prisma.$queryRaw`AND instanceId = ${instanceId}` : prisma.$queryRaw``}
        GROUP BY DATE(createdAt)
        ORDER BY date ASC
      `,
      prisma.$queryRaw`
        SELECT
          CAST(strftime('%H', createdAt) AS INTEGER) as hour,
          COUNT(*) as count
        FROM Message
        WHERE createdAt >= datetime('now', '-7 days')
          AND instanceId IN (SELECT id FROM Instance WHERE userId = ${req.user.id})
        GROUP BY hour
        ORDER BY hour ASC
      `,
      prisma.contact.findMany({
        where: { userId: req.user.id },
        orderBy: { totalMessages: 'desc' },
        take: 10,
        select: {
          id: true,
          name: true,
          phone: true,
          totalMessages: true,
          lastMessageAt: true
        }
      })
    ]);

    const total = await prisma.message.count({ where });
    const sent = await prisma.message.count({ where: { ...where, direction: 'outgoing' } });
    const received = await prisma.message.count({ where: { ...where, direction: 'incoming' } });

    res.json({
      success: true,
      data: {
        summary: { total, sent, received },
        dailyStats,
        hourlyStats,
        topContacts
      }
    });
  } catch (error) {
    next(error);
  }
}

export async function getContactsAnalytics(req, res, next) {
  try {
    const { days = 30 } = req.query;

    const total = await prisma.contact.count({ where: { userId: req.user.id } });

    const newContacts = await prisma.$queryRaw`
      SELECT DATE(createdAt) as date, COUNT(*) as count
      FROM Contact
      WHERE createdAt >= datetime('now', '-${parseInt(days)} days')
        AND userId = ${req.user.id}
      GROUP BY DATE(createdAt)
      ORDER BY date ASC
    `;

    const bySource = await prisma.contact.groupBy({
      by: ['source'],
      where: { userId: req.user.id },
      _count: true
    });

    const activeContacts = await prisma.contact.count({
      where: {
        userId: req.user.id,
        lastMessageAt: {
          gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000)
        }
      }
    });

    const blockedContacts = await prisma.contact.count({
      where: { userId: req.user.id, isBlocked: true }
    });

    res.json({
      success: true,
      data: {
        summary: { total, active: activeContacts, blocked: blockedContacts },
        newContacts,
        bySource: bySource.map(s => ({ source: s.source, count: s._count }))
      }
    });
  } catch (error) {
    next(error);
  }
}

export async function getAIAnalytics(req, res, next) {
  try {
    const { days = 30 } = req.query;

    const totalAI = await prisma.message.count({
      where: {
        instance: { userId: req.user.id },
        isAIGenerated: true
      }
    });

    const aiByDay = await prisma.$queryRaw`
      SELECT DATE(createdAt) as date, COUNT(*) as count
      FROM Message
      WHERE createdAt >= datetime('now', '-${parseInt(days)} days')
        AND isAIGenerated = 1
        AND instanceId IN (SELECT id FROM Instance WHERE userId = ${req.user.id})
      GROUP BY DATE(createdAt)
      ORDER BY date ASC
    `;

    const prompts = await prisma.prompt.findMany({
      where: { userId: req.user.id, isActive: true },
      select: {
        id: true,
        name: true,
        model: true,
        _count: {
          select: {
            aiConversations: true
          }
        }
      }
    });

    const totalTokens = await prisma.aiConversation.aggregate({
      where: {
        instance: { userId: req.user.id }
      },
      _sum: { tokensUsed: true }
    });

    res.json({
      success: true,
      data: {
        totalReplies: totalAI,
        byDay: aiByDay,
        prompts,
        totalTokens: totalTokens._sum.tokensUsed || 0
      }
    });
  } catch (error) {
    next(error);
  }
}
