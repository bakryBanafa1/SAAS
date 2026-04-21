import OpenAI from 'openai';
import Anthropic from '@anthropic-ai/sdk';
import config from '../config/index.js';
import prisma from '../config/database.js';

const openai = new OpenAI({
  apiKey: config.openai.apiKey
});

const anthropic = new Anthropic({
  apiKey: config.anthropic.apiKey
});

export async function generateAIResponse(promptId, userMessage, conversationHistory = []) {
  const prompt = await prisma.prompt.findUnique({
    where: { id: promptId }
  });

  if (!prompt) {
    throw new Error('Prompt not found');
  }

  if (prompt.model.startsWith('gpt') || prompt.model.startsWith('o')) {
    return generateOpenAIResponse(prompt, userMessage, conversationHistory);
  } else if (prompt.model.startsWith('claude')) {
    return generateClaudeResponse(prompt, userMessage, conversationHistory);
  } else {
    throw new Error('Unsupported model');
  }
}

async function generateOpenAIResponse(prompt, userMessage, conversationHistory) {
  const messages = [
    { role: 'system', content: prompt.systemPrompt },
    ...conversationHistory.map(msg => ({
      role: msg.role,
      content: msg.content
    })),
    { role: 'user', content: userMessage }
  ];

  const response = await openai.chat.completions.create({
    model: prompt.model || 'gpt-4',
    messages,
    temperature: prompt.temperature,
    max_tokens: prompt.maxTokens,
    top_p: prompt.topP,
    presence_penalty: prompt.presencePenalty,
    frequency_penalty: prompt.frequencyPenalty
  });

  return {
    content: response.choices[0].message.content,
    tokens: response.usage?.total_tokens || 0,
    model: response.model
  };
}

async function generateClaudeResponse(prompt, userMessage, conversationHistory) {
  const messages = [
    ...conversationHistory.map(msg => ({
      role: msg.role,
      content: msg.content
    })),
    { role: 'user', content: userMessage }
  ];

  const response = await anthropic.messages.create({
    model: prompt.model || 'claude-3-5-sonnet-20241022',
    system: prompt.systemPrompt,
    messages,
    temperature: prompt.temperature,
    max_tokens: prompt.maxTokens
  });

  return {
    content: response.content[0].type === 'text' ? response.content[0].text : '',
    tokens: response.usage?.input_tokens + response.usage?.output_tokens || 0,
    model: response.model
  };
}

export async function generateQuickReply(userId, context, options = {}) {
  const defaultPrompt = await prisma.prompt.findFirst({
    where: {
      userId,
      isDefault: true,
      isActive: true
    }
  });

  if (!defaultPrompt) {
    const firstPrompt = await prisma.prompt.findFirst({
      where: { userId, isActive: true }
    });

    if (!firstPrompt) {
      throw new Error('No active prompt found');
    }

    return generateAIResponse(firstPrompt.id, context);
  }

  return generateAIResponse(defaultPrompt.id, context);
}

export async function qualifyLead(promptId, contactData, messageHistory) {
  const prompt = await prisma.prompt.findUnique({
    where: { id: promptId }
  });

  if (!prompt) {
    throw new Error('Prompt not found');
  }

  const contextPrompt = `${prompt.systemPrompt}

Contact Information:
- Name: ${contactData.name}
- Phone: ${contactData.phone}
- Email: ${contactData.email || 'N/A'}
- Company: ${contactData.company || 'N/A'}
- Tags: ${contactData.tags || 'N/A'}

Recent Messages:
${messageHistory.map(m => `${m.direction === 'incoming' ? 'Customer' : 'You'}: ${m.content}`).join('\n')}

Based on the above information, provide a lead qualification analysis including:
1. Interest level (Hot/Warm/Cold)
2. Budget indicator (if mentioned)
3. Timeline (if mentioned)
4. Key pain points
5. Next recommended action`;

  if (prompt.model.startsWith('gpt')) {
    const response = await openai.chat.completions.create({
      model: prompt.model,
      messages: [{ role: 'user', content: contextPrompt }],
      temperature: 0.3,
      max_tokens: 500
    });

    return {
      analysis: response.choices[0].message.content,
      tokens: response.usage?.total_tokens || 0
    };
  } else {
    const response = await anthropic.messages.create({
      model: prompt.model,
      system: prompt.systemPrompt,
      messages: [{ role: 'user', content: contextPrompt }],
      temperature: 0.3,
      max_tokens: 500
    });

    return {
      analysis: response.content[0].type === 'text' ? response.content[0].text : '',
      tokens: response.usage?.input_tokens + response.usage?.output_tokens || 0
    };
  }
}

export async function testPrompt(promptId, testMessage) {
  return generateAIResponse(promptId, testMessage, []);
}
