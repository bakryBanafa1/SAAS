import { Router } from 'express';
import * as evolutionService from '../services/evolutionService.js';
import * as aiService from '../services/aiService.js';
import prisma from '../config/database.js';
import { getIO } from '../websocket/index.js';

const router = Router();

router.post('/:instanceName', async (req, res) => {
  try {
    // Evolution API v2 sends instance name in body
    const instanceName = req.body.instance || req.params.instanceName;
    const event = req.body.event;
    const data = req.body.data || req.body;
    const io = getIO();

    console.log('Webhook received:', JSON.stringify(req.body, null, 2).substring(0, 1000));

    // Handle connection status updates
    if (event === 'CONNECTION_UPDATE' || req.body.webhookUpdate) {
      const state = data?.state || req.body.webhookUpdate?.state;

      const result = await evolutionService.processWebhookUpdate({
        instanceName,
        webhookUpdate: { state }
      });

      io.to(`instance:${instanceName}`).emit('instance:status', {
        instance: instanceName,
        status: result.state
      });

      return res.json({ success: true });
    }

    // Handle incoming messages - Evolution API v2 format
    if (event === 'MESSAGES_UPSERT' || event === 'MESSAGE_RECEIVED' || req.body.key) {
      // Check if it's an incoming message (not from me)
      const messageData = data?.message || data;
      const key = data?.key || messageData?.key;
      const fromMe = key?.fromMe;

      // Only process incoming messages
      if (fromMe === false || fromMe === undefined) {
        const result = await evolutionService.processIncomingMessage({
          instanceName,
          data: {
            key,
            message: messageData
          }
        });

        if (result) {
          const instance = result.instance;

          io.to(`instance:${instanceName}`).emit('message:new', {
            message: result.message,
            contact: result.contact
          });

          io.to(`user:${instance.userId}`).emit('notification:new_message', {
            contact: result.contact,
            preview: result.message.content.substring(0, 100)
          });

          // AI Auto-reply
          if (instance.AIEnabled && instance.aiPromptId) {
            try {
              const history = await prisma.message.findMany({
                where: { contactId: result.contact.id },
                orderBy: { createdAt: 'desc' },
                take: 10
              });

              const aiResult = await aiService.generateAIResponse(
                instance.aiPromptId,
                result.message.content,
                history.reverse().map(m => ({
                  role: m.direction === 'incoming' ? 'user' : 'assistant',
                  content: m.content
                }))
              );

              if (aiResult.content) {
                await evolutionService.sendMessageWithTyping(
                  instance.evolutionInstance,
                  result.contact.phone,
                  aiResult.content,
                  instance.typingSimulator
                );

                await prisma.message.create({
                  data: {
                    instanceId: instance.id,
                    contactId: result.contact.id,
                    direction: 'outgoing',
                    content: aiResult.content,
                    status: 'sent',
                    isAIGenerated: true,
                    aiPromptId: instance.aiPromptId
                  }
                });

                io.to(`user:${instance.userId}`).emit('ai:reply', {
                  contact: result.contact,
                  response: aiResult.content
                });
              }
            } catch (aiError) {
              console.error('AI reply error:', aiError);
            }
          }
        }
      }
    }

    res.json({ success: true });
  } catch (error) {
    console.error('Webhook error:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

router.get('/n8n/:workflowId', async (req, res) => {
  try {
    const { workflowId } = req.params;

    const workflow = await prisma.workflow.findFirst({
      where: {
        id: workflowId,
        isActive: true
      }
    });

    if (!workflow) {
      return res.status(404).json({ success: false, message: 'Workflow not found' });
    }

    res.json({
      success: true,
      data: {
        workflowId: workflow.id,
        name: workflow.name,
        triggerType: workflow.triggerType
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

export default router;
