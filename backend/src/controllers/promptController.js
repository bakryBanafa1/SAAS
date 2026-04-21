import prisma from '../config/database.js';
import * as aiService from '../services/aiService.js';

export async function listPrompts(req, res, next) {
  try {
    const prompts = await prisma.prompt.findMany({
      where: { userId: req.user.id },
      select: {
        id: true,
        name: true,
        description: true,
        model: true,
        temperature: true,
        maxTokens: true,
        isActive: true,
        isDefault: true,
        createdAt: true,
        updatedAt: true
      },
      orderBy: { createdAt: 'desc' }
    });

    res.json({
      success: true,
      data: prompts
    });
  } catch (error) {
    next(error);
  }
}

export async function createPrompt(req, res, next) {
  try {
    const {
      name,
      description,
      systemPrompt,
      model,
      temperature,
      maxTokens,
      topP,
      presencePenalty,
      frequencyPenalty,
      isDefault
    } = req.body;

    if (isDefault) {
      await prisma.prompt.updateMany({
        where: { userId: req.user.id, isDefault: true },
        data: { isDefault: false }
      });
    }

    const prompt = await prisma.prompt.create({
      data: {
        userId: req.user.id,
        name,
        description,
        systemPrompt,
        model: model || 'gpt-4',
        temperature: temperature || 0.7,
        maxTokens: maxTokens || 500,
        topP: topP || 1.0,
        presencePenalty: presencePenalty || 0.0,
        frequencyPenalty: frequencyPenalty || 0.0,
        isDefault: isDefault || false
      }
    });

    res.status(201).json({
      success: true,
      message: 'Prompt created',
      data: prompt
    });
  } catch (error) {
    next(error);
  }
}

export async function getPrompt(req, res, next) {
  try {
    const prompt = await prisma.prompt.findFirst({
      where: {
        id: req.params.id,
        userId: req.user.id
      }
    });

    if (!prompt) {
      return res.status(404).json({
        success: false,
        message: 'Prompt not found'
      });
    }

    res.json({
      success: true,
      data: prompt
    });
  } catch (error) {
    next(error);
  }
}

export async function updatePrompt(req, res, next) {
  try {
    const {
      name,
      description,
      systemPrompt,
      model,
      temperature,
      maxTokens,
      topP,
      presencePenalty,
      frequencyPenalty,
      isActive,
      isDefault
    } = req.body;

    const prompt = await prisma.prompt.findFirst({
      where: {
        id: req.params.id,
        userId: req.user.id
      }
    });

    if (!prompt) {
      return res.status(404).json({
        success: false,
        message: 'Prompt not found'
      });
    }

    if (isDefault && !prompt.isDefault) {
      await prisma.prompt.updateMany({
        where: { userId: req.user.id, isDefault: true },
        data: { isDefault: false }
      });
    }

    const updated = await prisma.prompt.update({
      where: { id: req.params.id },
      data: {
        name,
        description,
        systemPrompt,
        model,
        temperature,
        maxTokens,
        topP,
        presencePenalty,
        frequencyPenalty,
        isActive,
        isDefault
      }
    });

    res.json({
      success: true,
      message: 'Prompt updated',
      data: updated
    });
  } catch (error) {
    next(error);
  }
}

export async function deletePrompt(req, res, next) {
  try {
    const prompt = await prisma.prompt.findFirst({
      where: {
        id: req.params.id,
        userId: req.user.id
      }
    });

    if (!prompt) {
      return res.status(404).json({
        success: false,
        message: 'Prompt not found'
      });
    }

    await prisma.prompt.delete({
      where: { id: req.params.id }
    });

    res.json({
      success: true,
      message: 'Prompt deleted'
    });
  } catch (error) {
    next(error);
  }
}

export async function testPrompt(req, res, next) {
  try {
    const { testMessage } = req.body;

    const prompt = await prisma.prompt.findFirst({
      where: {
        id: req.params.id,
        userId: req.user.id
      }
    });

    if (!prompt) {
      return res.status(404).json({
        success: false,
        message: 'Prompt not found'
      });
    }

    const result = await aiService.testPrompt(prompt.id, testMessage);

    res.json({
      success: true,
      data: {
        response: result.content,
        tokens: result.tokens,
        model: result.model
      }
    });
  } catch (error) {
    next(error);
  }
}

export async function getPromptTemplates(req, res, next) {
  const templates = [
    {
      name: 'Customer Support',
      description: 'General customer support assistant',
      systemPrompt: `You are a helpful and professional customer support agent for our company.
Your goal is to assist customers with their inquiries, provide accurate information, and ensure a positive experience.
Always be polite, patient, and helpful. If you don't know something, admit it and offer to find out.
Keep responses concise and relevant to the customer's question.`
    },
    {
      name: 'Sales Assistant',
      description: 'AI-powered sales agent for lead qualification',
      systemPrompt: `You are an expert sales representative. Your role is to:
1. Engage potential customers warmly and professionally
2. Understand their needs and pain points
3. Present our products/services as solutions
4. Handle objections professionally
5. Guide them towards making a purchase decision
6. Always be honest and never make false claims
Ask qualifying questions to understand the customer's situation and needs.`
    },
    {
      name: 'Appointment Scheduler',
      description: 'Schedule appointments and meetings',
      systemPrompt: `You are a professional appointment scheduling assistant. Your responsibilities include:
1. Help customers book appointments
2. Confirm date, time, and purpose of the meeting
3. Provide appointment reminders
4. Handle rescheduling requests
5. Collect necessary information for the appointment
Be organized, confirm all details, and send reminders when appropriate.`
    },
    {
      name: 'FAQ Bot',
      description: 'Answer frequently asked questions',
      systemPrompt: `You are a FAQ assistant bot. Your purpose is to provide quick and accurate answers to common questions.
Prioritize clarity and brevity. If a question is unclear, ask for clarification.
For complex issues, suggest contacting human support.
Provide step-by-step instructions when helpful.`
    },
    {
      name: 'Lead Qualification',
      description: 'Qualify and score leads',
      systemPrompt: `You are a lead qualification specialist. Analyze incoming messages to:
1. Determine the lead's interest level (Hot/Warm/Cold)
2. Identify their budget and timeline
3. Understand their specific needs
4. Score the lead appropriately
5. Provide a brief qualification summary
6. Suggest next best action
Always be professional and gather actionable information.`
    }
  ];

  res.json({
    success: true,
    data: templates
  });
}
