import axios from 'axios';
import config from '../config/index.js';
import prisma from '../config/database.js';

const evolutionApi = axios.create({
  baseURL: config.evolution.apiUrl,
  headers: {
    'Content-Type': 'application/json',
    'apikey': config.evolution.apiKey
  },
  timeout: 30000
});

export async function createInstance(instanceName) {
  try {
    const response = await evolutionApi.post('/instance/create', {
      instanceName,
      integration: 'WHATSAPP-BAILEYS',
      qrcode: true
    });

    // Set up webhook automatically after creating instance
    await setupWebhook(instanceName);

    return response.data;
  } catch (error) {
    console.error('Create instance error:', error.response?.data || error.message);
    throw new Error(error.response?.data?.message || 'Failed to create instance');
  }
}

export async function setupWebhook(instanceName) {
  try {
    // Get the base URL from config
    const webhookBaseUrl = config.webhook.baseUrl;
    const webhookUrl = `${webhookBaseUrl}/webhook`;

    const response = await evolutionApi.post(`/webhook/set/${instanceName}`, {
      webhook: {
        url: webhookUrl,
        enabled: true,
        webhookByEvents: true,
        events: [
          'MESSAGES_UPSERT',
          'MESSAGES_UPDATE',
          'MESSAGES_DELETE',
          'CONNECTION_UPDATE',
          'QRCODE_UPDATED'
        ]
      }
    });

    console.log(`Webhook configured for ${instanceName}:`, response.data);
    return response.data;
  } catch (error) {
    console.error('Setup webhook error:', error.response?.data || error.message);
    // Don't throw - webhook setup failure shouldn't block instance creation
    return null;
  }
}

export async function getWebhookSettings(instanceName) {
  try {
    const response = await evolutionApi.get(`/webhook/${instanceName}`);
    return response.data;
  } catch (error) {
    console.error('Get webhook error:', error.response?.data || error.message);
    return null;
  }
}

export async function connectInstance(instanceName) {
  // Evolution API v2 uses GET method to request QR code
  try {
    // First check if already connected
    const statusResponse = await evolutionApi.get(`/instance/connectionState/${instanceName}`);

    if (statusResponse.data?.instance?.state === 'open') {
      console.log('Instance already connected');
      return {
        qrcode: null,
        base64: null,
        status: 'connected',
        phoneNumber: statusResponse.data.instance.phoneNumber
      };
    }

    // Ensure webhook is set up before requesting QR
    await setupWebhook(instanceName);

    // If not connected, request new QR code
    console.log('Requesting QR code for:', instanceName);
    const response = await evolutionApi.get(`/instance/connect/${instanceName}`);
    console.log('QR Code received:', response.data?.code ? 'Yes' : 'No');

    return {
      ...response.data,
      status: response.data?.code ? 'pending' : 'unknown'
    };
  } catch (error) {
    console.error('Connect instance error:', error.response?.data || error.message);

    const errorMsg = error.response?.data?.message || error.message;

    if (errorMsg?.includes('no available server')) {
      throw new Error('QR code service is currently unavailable. Please try again later.');
    }

    throw new Error(errorMsg || 'Failed to connect instance');
  }
}

export async function getConnectionStatus(instanceName) {
  try {
    const response = await evolutionApi.get(`/instance/connectionState/${instanceName}`);
    const state = response.data?.instance?.state;

    // If connected, update the database
    if (state === 'open') {
      const instance = await prisma.instance.findFirst({
        where: { evolutionInstance: instanceName }
      });

      if (instance) {
        await prisma.instance.update({
          where: { id: instance.id },
          data: {
            status: 'connected',
            phoneNumber: response.data.instance.phoneNumber,
            lastConnectedAt: new Date(),
            qrCode: null
          }
        });
      }
    }

    return response.data;
  } catch (error) {
    console.error('Get status error:', error.response?.data || error.message);
    throw new Error(error.response?.data?.message || 'Failed to get status');
  }
}

export async function getQRCode(instanceName) {
  // IMPORTANT: Never call /instance/connect on an already connected instance
  // This will DELETE the existing session!
  try {
    // First check the current state
    const statusResponse = await evolutionApi.get(`/instance/connectionState/${instanceName}`);
    const state = statusResponse.data?.instance?.state;

    // If already connected, return connected status - DO NOT call connect endpoint
    if (state === 'open') {
      return {
        code: null,
        base64: null,
        qrcode: null,
        status: 'connected',
        phoneNumber: statusResponse.data.instance.phoneNumber
      };
    }

    // Only request QR code if not connected
    const response = await evolutionApi.get(`/instance/connect/${instanceName}`);
    return response.data;
  } catch (error) {
    console.error('Get QR error:', error.response?.data || error.message);
    throw new Error(error.response?.data?.message || 'Failed to get QR code');
  }
}

export async function logoutInstance(instanceName) {
  try {
    const response = await evolutionApi.delete(`/instance/logout/${instanceName}`);
    return response.data;
  } catch (error) {
    console.error('Logout error:', error.response?.data || error.message);
    throw new Error(error.response?.data?.message || 'Failed to logout');
  }
}

export async function deleteInstance(instanceName) {
  try {
    const response = await evolutionApi.delete(`/instance/delete/${instanceName}`);
    return response.data;
  } catch (error) {
    console.error('Delete instance error:', error.response?.data || error.message);
    throw new Error(error.response?.data?.message || 'Failed to delete instance');
  }
}

export async function sendTextMessage(instanceName, number, text) {
  try {
    const response = await evolutionApi.post(`/message/sendText/${instanceName}`, {
      number: number.replace(/\D/g, ''),
      text
    });

    return response.data;
  } catch (error) {
    console.error('Send message error:', error.response?.data || error.message);
    throw new Error(error.response?.data?.message || 'Failed to send message');
  }
}

export async function sendMediaMessage(instanceName, number, mediaUrl, caption, mimetype) {
  try {
    const response = await evolutionApi.post(`/message/sendMedia/${instanceName}`, {
      number: number.replace(/\D/g, ''),
      mediaUrl,
      caption,
      mimetype: mimetype || 'image/jpeg'
    });

    return response.data;
  } catch (error) {
    console.error('Send media error:', error.response?.data || error.message);
    throw new Error(error.response?.data?.message || 'Failed to send media');
  }
}

export async function sendReaction(instanceName, number, messageId, reaction) {
  try {
    const response = await evolutionApi.post(`/message/react/${instanceName}`, {
      number: number.replace(/\D/g, ''),
      messageId,
      reaction
    });

    return response.data;
  } catch (error) {
    console.error('Send reaction error:', error.response?.data || error.message);
    throw new Error(error.response?.data?.message || 'Failed to send reaction');
  }
}

export async function setTyping(instanceName, number, typing) {
  try {
    await evolutionApi.post(`/message/typing/${instanceName}`, {
      number: number.replace(/\D/g, ''),
      typing
    });
  } catch (error) {
    console.error('Set typing error:', error.response?.data || error.message);
  }
}

export async function restartInstance(instanceName) {
  try {
    const response = await evolutionApi.post(`/instance/restart/${instanceName}`);
    return response.data;
  } catch (error) {
    console.error('Restart error:', error.response?.data || error.message);
    throw new Error(error.response?.data?.message || 'Failed to restart instance');
  }
}

export async function sendMessageWithTyping(instanceName, number, text, simulateTyping = true) {
  if (simulateTyping) {
    await setTyping(instanceName, number, true);
    await new Promise(resolve => setTimeout(resolve, 1000 + Math.random() * 2000));
  }

  const result = await sendTextMessage(instanceName, number, text);

  if (simulateTyping) {
    await setTyping(instanceName, number, false);
  }

  return result;
}

export async function processIncomingMessage(webhookData) {
  const { instanceName, data } = webhookData;

  const instance = await prisma.instance.findFirst({
    where: {
      evolutionInstance: instanceName
    },
    include: {
      user: true
    }
  });

  if (!instance) {
    console.log('Instance not found for:', instanceName);
    return null;
  }

  const phone = data.key?.remoteJid?.replace('@s.whatsapp.net', '');
  const messageContent = data.message?.conversation ||
                         data.message?.extendedTextMessage?.text ||
                         data.message?.imageMessage?.caption || '';
  const messageId = data.key?.id;
  const fromMe = data.key?.fromMe;

  if (fromMe) {
    return null;
  }

  let contact = await prisma.contact.findUnique({
    where: {
      instanceId_phone: {
        instanceId: instance.id,
        phone
      }
    }
  });

  if (!contact) {
    contact = await prisma.contact.create({
      data: {
        userId: instance.userId,
        instanceId: instance.id,
        name: phone,
        phone,
        source: 'incoming'
      }
    });
  }

  const message = await prisma.message.create({
    data: {
      instanceId: instance.id,
      contactId: contact.id,
      direction: 'incoming',
      content: messageContent,
      messageId,
      status: 'delivered',
      messageType: data.message?.imageMessage ? 'image' : 'text',
      mediaUrl: data.message?.imageMessage?.url
    }
  });

  await prisma.contact.update({
    where: { id: contact.id },
    data: {
      totalMessages: { increment: 1 },
      lastMessageAt: new Date()
    }
  });

  return { message, contact, instance };
}

export async function processWebhookUpdate(webhookData) {
  const { instanceName, webhookUpdate } = webhookData;

  const state = webhookUpdate.state;

  const instance = await prisma.instance.findFirst({
    where: { evolutionInstance: instanceName }
  });

  if (instance) {
    await prisma.instance.update({
      where: { id: instance.id },
      data: {
        status: state === 'open' ? 'connected' : 'disconnected',
        lastConnectedAt: state === 'open' ? new Date() : undefined
      }
    });
  }

  return { state, instance };
}

export async function setupWebhookWithUrl(instanceName, webhookUrl) {
  try {
    const response = await evolutionApi.post(`/webhook/set/${instanceName}`, {
      webhook: {
        url: webhookUrl,
        enabled: true,
        webhookByEvents: true,
        events: [
          'MESSAGES_UPSERT',
          'MESSAGES_UPDATE',
          'MESSAGES_DELETE',
          'CONNECTION_UPDATE',
          'QRCODE_UPDATED'
        ]
      }
    });

    console.log(`Webhook configured for ${instanceName}:`, response.data);
    return response.data;
  } catch (error) {
    console.error('Setup webhook error:', error.response?.data || error.message);
    return null;
  }
}
