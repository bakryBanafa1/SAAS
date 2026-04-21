import prisma from '../config/database.js';
import { sendMessageWithTyping } from './evolutionService.js';
import { getIO } from '../websocket/index.js';

export async function createBroadcast(userId, data) {
  const instance = await prisma.instance.findFirst({
    where: {
      id: data.instanceId,
      userId
    }
  });

  if (!instance) {
    throw new Error('Instance not found');
  }

  let contactFilter = {};
  try {
    contactFilter = JSON.parse(data.contactFilter || '{}');
  } catch {}

  let contactCount = await prisma.contact.count({
    where: {
      userId,
      instanceId: data.instanceId,
      isBlocked: false,
      ...(contactFilter.tags?.length ? {
        tags: { hasSome: contactFilter.tags }
      } : {})
    }
  });

  const broadcast = await prisma.broadcast.create({
    data: {
      userId,
      instanceId: data.instanceId,
      name: data.name,
      messageTemplate: data.messageTemplate,
      mediaUrl: data.mediaUrl,
      contactFilter: data.contactFilter || '{}',
      totalContacts: contactCount,
      delayBetween: data.delayBetween || 5,
      batchSize: data.batchSize || 10
    }
  });

  return broadcast;
}

export async function startBroadcast(broadcastId) {
  const broadcast = await prisma.broadcast.findUnique({
    where: { id: broadcastId },
    include: {
      instance: true
    }
  });

  if (!broadcast) {
    throw new Error('Broadcast not found');
  }

  if (broadcast.status === 'running') {
    throw new Error('Broadcast already running');
  }

  let contactFilter = {};
  try {
    contactFilter = JSON.parse(broadcast.contactFilter || '{}');
  } catch {}

  const contacts = await prisma.contact.findMany({
    where: {
      instanceId: broadcast.instanceId,
      isBlocked: false,
      ...(contactFilter.tags?.length ? {
        tags: { hasSome: contactFilter.tags }
      } : {})
    },
    select: {
      id: true,
      phone: true,
      name: true
    }
  });

  await prisma.broadcast.update({
    where: { id: broadcastId },
    data: {
      status: 'running',
      startedAt: new Date(),
      totalContacts: contacts.length
    }
  });

  const io = getIO();

  for (let i = 0; i < contacts.length; i++) {
    const contact = contacts[i];

    try {
      const personalizedMessage = broadcast.messageTemplate
        .replace(/\{name\}/g, contact.name)
        .replace(/\{phone\}/g, contact.phone);

      await sendMessageWithTyping(
        broadcast.instance.evolutionInstance,
        contact.phone,
        personalizedMessage,
        broadcast.instance.typingSimulator
      );

      await prisma.message.create({
        data: {
          instanceId: broadcast.instanceId,
          contactId: contact.id,
          direction: 'outgoing',
          content: personalizedMessage,
          status: 'sent'
        }
      });

      await prisma.broadcast.update({
        where: { id: broadcastId },
        data: {
          sentCount: { increment: 1 }
        }
      });

      io.to(`user:${broadcast.userId}`).emit('broadcast:progress', {
        broadcastId,
        progress: Math.round(((i + 1) / contacts.length) * 100),
        sent: i + 1,
        failed: 0
      });

    } catch (error) {
      await prisma.broadcast.update({
        where: { id: broadcastId },
        data: {
          failedCount: { increment: 1 }
        }
      });
      console.error(`Failed to send to ${contact.phone}:`, error.message);
    }

    if (broadcast.delayBetween > 0 && i < contacts.length - 1) {
      await new Promise(resolve => setTimeout(resolve, broadcast.delayBetween * 1000));
    }
  }

  const updatedBroadcast = await prisma.broadcast.update({
    where: { id: broadcastId },
    data: {
      status: 'completed',
      completedAt: new Date(),
      deliveryRate: contacts.length > 0
        ? ((contacts.length - 0) / contacts.length) * 100
        : 0
    }
  });

  io.to(`user:${broadcast.userId}`).emit('broadcast:completed', {
    broadcastId,
    status: 'completed',
    sent: updatedBroadcast.sentCount,
    failed: updatedBroadcast.failedCount
  });

  return updatedBroadcast;
}

export async function pauseBroadcast(broadcastId) {
  return prisma.broadcast.update({
    where: { id: broadcastId },
    data: {
      status: 'paused'
    }
  });
}

export async function cancelBroadcast(broadcastId) {
  return prisma.broadcast.update({
    where: { id: broadcastId },
    data: {
      status: 'cancelled'
    }
  });
}

export async function getBroadcastProgress(broadcastId) {
  const broadcast = await prisma.broadcast.findUnique({
    where: { id: broadcastId },
    select: {
      id: true,
      status: true,
      totalContacts: true,
      sentCount: true,
      failedCount: true,
      startedAt: true,
      completedAt: true
    }
  });

  if (!broadcast) {
    throw new Error('Broadcast not found');
  }

  return {
    ...broadcast,
    progress: broadcast.totalContacts > 0
      ? Math.round(((broadcast.sentCount + broadcast.failedCount) / broadcast.totalContacts) * 100)
      : 0
  };
}
