import prisma from '../config/database.js';
import * as broadcastService from '../services/broadcastService.js';

export async function listBroadcasts(req, res, next) {
  try {
    const { page = 1, limit = 20, status } = req.query;

    const where = {
      userId: req.user.id,
      ...(status && { status })
    };

    const broadcasts = await prisma.broadcast.findMany({
      where,
      include: {
        instance: {
          select: {
            id: true,
            name: true
          }
        }
      },
      orderBy: { createdAt: 'desc' },
      skip: (parseInt(page) - 1) * parseInt(limit),
      take: parseInt(limit)
    });

    const total = await prisma.broadcast.count({ where });

    res.json({
      success: true,
      data: {
        broadcasts,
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

export async function createBroadcast(req, res, next) {
  try {
    const result = await broadcastService.createBroadcast(req.user.id, req.body);

    res.status(201).json({
      success: true,
      message: 'Broadcast created',
      data: result
    });
  } catch (error) {
    next(error);
  }
}

export async function getBroadcast(req, res, next) {
  try {
    const broadcast = await prisma.broadcast.findFirst({
      where: {
        id: req.params.id,
        userId: req.user.id
      },
      include: {
        instance: {
          select: {
            id: true,
            name: true
          }
        }
      }
    });

    if (!broadcast) {
      return res.status(404).json({
        success: false,
        message: 'Broadcast not found'
      });
    }

    res.json({
      success: true,
      data: broadcast
    });
  } catch (error) {
    next(error);
  }
}

export async function startBroadcast(req, res, next) {
  try {
    const broadcast = await prisma.broadcast.findFirst({
      where: {
        id: req.params.id,
        userId: req.user.id
      }
    });

    if (!broadcast) {
      return res.status(404).json({
        success: false,
        message: 'Broadcast not found'
      });
    }

    if (broadcast.status === 'running') {
      return res.status(400).json({
        success: false,
        message: 'Broadcast already running'
      });
    }

    broadcastService.startBroadcast(broadcast.id).catch(console.error);

    res.json({
      success: true,
      message: 'Broadcast started',
      data: {
        id: broadcast.id,
        status: 'running'
      }
    });
  } catch (error) {
    next(error);
  }
}

export async function pauseBroadcast(req, res, next) {
  try {
    const broadcast = await prisma.broadcast.findFirst({
      where: {
        id: req.params.id,
        userId: req.user.id
      }
    });

    if (!broadcast) {
      return res.status(404).json({
        success: false,
        message: 'Broadcast not found'
      });
    }

    const updated = await broadcastService.pauseBroadcast(broadcast.id);

    res.json({
      success: true,
      message: 'Broadcast paused',
      data: updated
    });
  } catch (error) {
    next(error);
  }
}

export async function cancelBroadcast(req, res, next) {
  try {
    const broadcast = await prisma.broadcast.findFirst({
      where: {
        id: req.params.id,
        userId: req.user.id
      }
    });

    if (!broadcast) {
      return res.status(404).json({
        success: false,
        message: 'Broadcast not found'
      });
    }

    const updated = await broadcastService.cancelBroadcast(broadcast.id);

    res.json({
      success: true,
      message: 'Broadcast cancelled',
      data: updated
    });
  } catch (error) {
    next(error);
  }
}

export async function getBroadcastProgress(req, res, next) {
  try {
    const broadcast = await prisma.broadcast.findFirst({
      where: {
        id: req.params.id,
        userId: req.user.id
      }
    });

    if (!broadcast) {
      return res.status(404).json({
        success: false,
        message: 'Broadcast not found'
      });
    }

    const progress = await broadcastService.getBroadcastProgress(broadcast.id);

    res.json({
      success: true,
      data: progress
    });
  } catch (error) {
    next(error);
  }
}

export async function deleteBroadcast(req, res, next) {
  try {
    const broadcast = await prisma.broadcast.findFirst({
      where: {
        id: req.params.id,
        userId: req.user.id
      }
    });

    if (!broadcast) {
      return res.status(404).json({
        success: false,
        message: 'Broadcast not found'
      });
    }

    if (broadcast.status === 'running') {
      return res.status(400).json({
        success: false,
        message: 'Cannot delete running broadcast'
      });
    }

    await prisma.broadcast.delete({
      where: { id: req.params.id }
    });

    res.json({
      success: true,
      message: 'Broadcast deleted'
    });
  } catch (error) {
    next(error);
  }
}
