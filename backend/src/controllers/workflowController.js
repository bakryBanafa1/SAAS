import prisma from '../config/database.js';

export async function listWorkflows(req, res, next) {
  try {
    const workflows = await prisma.workflow.findMany({
      where: { userId: req.user.id },
      orderBy: { createdAt: 'desc' }
    });

    res.json({
      success: true,
      data: workflows
    });
  } catch (error) {
    next(error);
  }
}

export async function createWorkflow(req, res, next) {
  try {
    const { name, description, n8nWebhookUrl, triggerType, triggerEvent, config, headers } = req.body;

    const workflow = await prisma.workflow.create({
      data: {
        userId: req.user.id,
        name,
        description,
        n8nWebhookUrl,
        triggerType: triggerType || 'webhook',
        triggerEvent,
        config: JSON.stringify(config || {}),
        headers: JSON.stringify(headers || {})
      }
    });

    res.status(201).json({
      success: true,
      message: 'Workflow created',
      data: workflow
    });
  } catch (error) {
    next(error);
  }
}

export async function getWorkflow(req, res, next) {
  try {
    const workflow = await prisma.workflow.findFirst({
      where: {
        id: req.params.id,
        userId: req.user.id
      }
    });

    if (!workflow) {
      return res.status(404).json({
        success: false,
        message: 'Workflow not found'
      });
    }

    res.json({
      success: true,
      data: workflow
    });
  } catch (error) {
    next(error);
  }
}

export async function updateWorkflow(req, res, next) {
  try {
    const { name, description, n8nWebhookUrl, triggerType, triggerEvent, config, headers, isActive } = req.body;

    const workflow = await prisma.workflow.findFirst({
      where: {
        id: req.params.id,
        userId: req.user.id
      }
    });

    if (!workflow) {
      return res.status(404).json({
        success: false,
        message: 'Workflow not found'
      });
    }

    const updated = await prisma.workflow.update({
      where: { id: req.params.id },
      data: {
        name,
        description,
        n8nWebhookUrl,
        triggerType,
        triggerEvent,
        config: config ? JSON.stringify(config) : undefined,
        headers: headers ? JSON.stringify(headers) : undefined,
        isActive
      }
    });

    res.json({
      success: true,
      message: 'Workflow updated',
      data: updated
    });
  } catch (error) {
    next(error);
  }
}

export async function deleteWorkflow(req, res, next) {
  try {
    const workflow = await prisma.workflow.findFirst({
      where: {
        id: req.params.id,
        userId: req.user.id
      }
    });

    if (!workflow) {
      return res.status(404).json({
        success: false,
        message: 'Workflow not found'
      });
    }

    await prisma.workflow.delete({
      where: { id: req.params.id }
    });

    res.json({
      success: true,
      message: 'Workflow deleted'
    });
  } catch (error) {
    next(error);
  }
}

export async function testWorkflow(req, res, next) {
  try {
    const { data } = req.body;

    const workflow = await prisma.workflow.findFirst({
      where: {
        id: req.params.id,
        userId: req.user.id
      }
    });

    if (!workflow) {
      return res.status(404).json({
        success: false,
        message: 'Workflow not found'
      });
    }

    if (!workflow.n8nWebhookUrl) {
      return res.status(400).json({
        success: false,
        message: 'No webhook URL configured'
      });
    }

    const response = await fetch(workflow.n8nWebhookUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...JSON.parse(workflow.headers || '{}')
      },
      body: JSON.stringify({
        test: true,
        data
      })
    });

    const result = await response.json();

    res.json({
      success: true,
      message: 'Workflow test executed',
      data: {
        status: response.status,
        response: result
      }
    });
  } catch (error) {
    next(error);
  }
}

export async function triggerWorkflow(req, res, next) {
  try {
    const workflow = await prisma.workflow.findFirst({
      where: {
        id: req.params.id,
        userId: req.user.id,
        isActive: true
      }
    });

    if (!workflow) {
      return res.status(404).json({
        success: false,
        message: 'Workflow not found or inactive'
      });
    }

    await prisma.workflow.update({
      where: { id: workflow.id },
      data: {
        lastTriggeredAt: new Date(),
        triggerCount: { increment: 1 }
      }
    });

    if (workflow.n8nWebhookUrl) {
      await fetch(workflow.n8nWebhookUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...JSON.parse(workflow.headers || '{}')
        },
        body: JSON.stringify(req.body)
      });
    }

    res.json({
      success: true,
      message: 'Workflow triggered'
    });
  } catch (error) {
    next(error);
  }
}
