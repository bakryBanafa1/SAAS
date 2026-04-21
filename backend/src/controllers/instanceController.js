import prisma from '../config/database.js';
import * as evolutionService from '../services/evolutionService.js';
import { v4 as uuidv4 } from 'uuid';

export async function listInstances(req, res, next) {
  try {
    const instances = await prisma.instance.findMany({
      where: { userId: req.user.id },
      select: {
        id: true,
        name: true,
        status: true,
        phoneNumber: true,
        profilePicture: true,
        AIEnabled: true,
        typingSimulator: true,
        webhookUrl: true,
        lastConnectedAt: true,
        createdAt: true
      },
      orderBy: { createdAt: 'desc' }
    });

    res.json({
      success: true,
      data: instances
    });
  } catch (error) {
    next(error);
  }
}

export async function createInstance(req, res, next) {
  try {
    const { name } = req.body;

    const userInstanceCount = await prisma.instance.count({
      where: { userId: req.user.id }
    });

    if (userInstanceCount >= req.user.maxInstances) {
      return res.status(403).json({
        success: false,
        message: `Maximum instances (${req.user.maxInstances}) reached for your plan`
      });
    }

    const existingInstance = await prisma.instance.findFirst({
      where: {
        userId: req.user.id,
        name
      }
    });

    if (existingInstance) {
      return res.status(409).json({
        success: false,
        message: 'Instance with this name already exists'
      });
    }

    const evolutionInstanceName = `${req.user.id.slice(0, 8)}_${name}_${uuidv4().slice(0, 4)}`;

    const evolutionResult = await evolutionService.createInstance(evolutionInstanceName);

    const instance = await prisma.instance.create({
      data: {
        userId: req.user.id,
        name,
        evolutionInstance: evolutionInstanceName,
        evolutionToken: evolutionResult.token || uuidv4(),
        status: 'pending'
      }
    });

    res.status(201).json({
      success: true,
      message: 'Instance created',
      data: {
        id: instance.id,
        name: instance.name,
        status: instance.status,
        evolutionToken: instance.evolutionToken
      }
    });
  } catch (error) {
    next(error);
  }
}

export async function getInstance(req, res, next) {
  try {
    const instance = await prisma.instance.findFirst({
      where: {
        id: req.params.id,
        userId: req.user.id
      },
      include: {
        _count: {
          select: {
            contacts: true,
            messages: true
          }
        }
      }
    });

    if (!instance) {
      return res.status(404).json({
        success: false,
        message: 'Instance not found'
      });
    }

    res.json({
      success: true,
      data: instance
    });
  } catch (error) {
    next(error);
  }
}

export async function updateInstance(req, res, next) {
  try {
    const { name, typingSimulator, AIEnabled, webhookUrl, aiPromptId } = req.body;

    const instance = await prisma.instance.findFirst({
      where: {
        id: req.params.id,
        userId: req.user.id
      }
    });

    if (!instance) {
      return res.status(404).json({
        success: false,
        message: 'Instance not found'
      });
    }

    const updated = await prisma.instance.update({
      where: { id: req.params.id },
      data: {
        name: name || instance.name,
        typingSimulator,
        AIEnabled,
        webhookUrl,
        aiPromptId: aiPromptId || null
      }
    });

    res.json({
      success: true,
      message: 'Instance updated',
      data: updated
    });
  } catch (error) {
    next(error);
  }
}

export async function deleteInstance(req, res, next) {
  try {
    const instance = await prisma.instance.findFirst({
      where: {
        id: req.params.id,
        userId: req.user.id
      }
    });

    if (!instance) {
      return res.status(404).json({
        success: false,
        message: 'Instance not found'
      });
    }

    try {
      await evolutionService.deleteInstance(instance.evolutionInstance);
    } catch (e) {
      console.log('Evolution API delete failed, continuing with DB delete');
    }

    await prisma.instance.delete({
      where: { id: req.params.id }
    });

    res.json({
      success: true,
      message: 'Instance deleted'
    });
  } catch (error) {
    next(error);
  }
}

export async function connectInstance(req, res, next) {
  try {
    const instance = await prisma.instance.findFirst({
      where: {
        id: req.params.id,
        userId: req.user.id
      }
    });

    if (!instance) {
      return res.status(404).json({
        success: false,
        message: 'Instance not found'
      });
    }

    const qrResult = await evolutionService.connectInstance(instance.evolutionInstance);

    // Check if already connected
    if (qrResult.status === 'connected') {
      // Update database status
      await prisma.instance.update({
        where: { id: instance.id },
        data: {
          status: 'connected',
          qrCode: null,
          lastConnectedAt: new Date()
        }
      });

      return res.json({
        success: true,
        message: 'Instance already connected',
        data: {
          status: 'connected',
          phoneNumber: qrResult.phoneNumber
        }
      });
    }

    // If not connected, return QR code
    res.json({
      success: true,
      message: 'QR code generated',
      data: {
        qrcode: qrResult.qrcode || qrResult.base64,
        base64: qrResult.base64
      }
    });
  } catch (error) {
    next(error);
  }
}

export async function getQRCode(req, res, next) {
  try {
    const instance = await prisma.instance.findFirst({
      where: {
        id: req.params.id,
        userId: req.user.id
      }
    });

    if (!instance) {
      return res.status(404).json({
        success: false,
        message: 'Instance not found'
      });
    }

    // Check connection status FIRST - never call connect endpoint on connected instance
    const status = await evolutionService.getConnectionStatus(instance.evolutionInstance);

    if (status.instance?.state === 'open') {
      // Already connected - update database and return connected status
      await prisma.instance.update({
        where: { id: instance.id },
        data: {
          status: 'connected',
          phoneNumber: status.instance.phoneNumber || instance.phoneNumber,
          lastConnectedAt: new Date(),
          qrCode: null
        }
      });

      return res.json({
        success: true,
        data: {
          status: 'connected',
          phoneNumber: status.instance.phoneNumber || instance.phoneNumber
        }
      });
    }

    // Instance is not connected - get QR code
    const qrResult = await evolutionService.getQRCode(instance.evolutionInstance);

    // Only save QR if we got one (not connected)
    if (qrResult.base64 || qrResult.qrcode) {
      await prisma.instance.update({
        where: { id: instance.id },
        data: {
          qrCode: JSON.stringify(qrResult),
          qrCodeUpdatedAt: new Date()
        }
      });
    }

    res.json({
      success: true,
      data: {
        status: status.instance?.state || 'disconnected',
        qrcode: qrResult.qrcode || qrResult.base64,
        base64: qrResult.base64
      }
    });
  } catch (error) {
    next(error);
  }
}

export async function disconnectInstance(req, res, next) {
  try {
    const instance = await prisma.instance.findFirst({
      where: {
        id: req.params.id,
        userId: req.user.id
      }
    });

    if (!instance) {
      return res.status(404).json({
        success: false,
        message: 'Instance not found'
      });
    }

    try {
      await evolutionService.logoutInstance(instance.evolutionInstance);
    } catch (e) {
      console.log('Logout error:', e.message);
    }

    await prisma.instance.update({
      where: { id: instance.id },
      data: {
        status: 'disconnected',
        qrCode: null,
        phoneNumber: null
      }
    });

    res.json({
      success: true,
      message: 'Instance disconnected'
    });
  } catch (error) {
    next(error);
  }
}

export async function restartInstance(req, res, next) {
  try {
    const instance = await prisma.instance.findFirst({
      where: {
        id: req.params.id,
        userId: req.user.id
      }
    });

    if (!instance) {
      return res.status(404).json({
        success: false,
        message: 'Instance not found'
      });
    }

    await evolutionService.restartInstance(instance.evolutionInstance);

    res.json({
      success: true,
      message: 'Instance restart initiated'
    });
  } catch (error) {
    next(error);
  }
}

export async function updateWebhook(req, res, next) {
  try {
    const { webhookUrl } = req.body;

    const instance = await prisma.instance.findFirst({
      where: {
        id: req.params.id,
        userId: req.user.id
      }
    });

    if (!instance) {
      return res.status(404).json({
        success: false,
        message: 'Instance not found'
      });
    }

    // Update local webhook URL
    await prisma.instance.update({
      where: { id: req.params.id },
      data: { webhookUrl }
    });

    // Update webhook on Evolution API
    if (webhookUrl) {
      await evolutionService.setupWebhookWithUrl(instance.evolutionInstance, webhookUrl);
    }

    res.json({
      success: true,
      message: 'Webhook URL updated'
    });
  } catch (error) {
    next(error);
  }
}
