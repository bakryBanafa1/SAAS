import prisma from '../config/database.js';

export async function listContacts(req, res, next) {
  try {
    const {
      instanceId,
      page = 1,
      limit = 50,
      search,
      tags,
      sortBy = 'lastMessageAt',
      sortOrder = 'desc'
    } = req.query;

    const where = {
      userId: req.user.id,
      ...(instanceId && { instanceId }),
      ...(search && {
        OR: [
          { name: { contains: search } },
          { phone: { contains: search } },
          { email: { contains: search } }
        ]
      })
    };

    const contacts = await prisma.contact.findMany({
      where,
      select: {
        id: true,
        name: true,
        phone: true,
        email: true,
        company: true,
        tags: true,
        notes: true,
        totalMessages: true,
        lastMessageAt: true,
        isBlocked: true,
        isStarred: true,
        source: true,
        createdAt: true,
        instance: {
          select: {
            id: true,
            name: true
          }
        }
      },
      orderBy: { [sortBy]: sortOrder },
      skip: (parseInt(page) - 1) * parseInt(limit),
      take: parseInt(limit)
    });

    const total = await prisma.contact.count({ where });

    res.json({
      success: true,
      data: {
        contacts,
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

export async function createContact(req, res, next) {
  try {
    const { instanceId, name, phone, email, company, tags, notes } = req.body;

    const instance = await prisma.instance.findFirst({
      where: {
        id: instanceId,
        userId: req.user.id
      }
    });

    if (!instance) {
      return res.status(404).json({
        success: false,
        message: 'Instance not found'
      });
    }

    const existingContact = await prisma.contact.findUnique({
      where: {
        instanceId_phone: {
          instanceId,
          phone
        }
      }
    });

    if (existingContact) {
      return res.status(409).json({
        success: false,
        message: 'Contact with this phone already exists'
      });
    }

    const contact = await prisma.contact.create({
      data: {
        userId: req.user.id,
        instanceId,
        name,
        phone,
        email,
        company,
        tags: JSON.stringify(tags || []),
        notes
      }
    });

    res.status(201).json({
      success: true,
      message: 'Contact created',
      data: contact
    });
  } catch (error) {
    next(error);
  }
}

export async function getContact(req, res, next) {
  try {
    const contact = await prisma.contact.findFirst({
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
        },
        messages: {
          orderBy: { createdAt: 'desc' },
          take: 50
        }
      }
    });

    if (!contact) {
      return res.status(404).json({
        success: false,
        message: 'Contact not found'
      });
    }

    res.json({
      success: true,
      data: contact
    });
  } catch (error) {
    next(error);
  }
}

export async function updateContact(req, res, next) {
  try {
    const { name, email, company, tags, notes, isBlocked, isStarred } = req.body;

    const contact = await prisma.contact.findFirst({
      where: {
        id: req.params.id,
        userId: req.user.id
      }
    });

    if (!contact) {
      return res.status(404).json({
        success: false,
        message: 'Contact not found'
      });
    }

    const updated = await prisma.contact.update({
      where: { id: req.params.id },
      data: {
        name,
        email,
        company,
        tags: tags ? JSON.stringify(tags) : undefined,
        notes,
        isBlocked,
        isStarred
      }
    });

    res.json({
      success: true,
      message: 'Contact updated',
      data: updated
    });
  } catch (error) {
    next(error);
  }
}

export async function deleteContact(req, res, next) {
  try {
    const contact = await prisma.contact.findFirst({
      where: {
        id: req.params.id,
        userId: req.user.id
      }
    });

    if (!contact) {
      return res.status(404).json({
        success: false,
        message: 'Contact not found'
      });
    }

    await prisma.contact.delete({
      where: { id: req.params.id }
    });

    res.json({
      success: true,
      message: 'Contact deleted'
    });
  } catch (error) {
    next(error);
  }
}

export async function importContacts(req, res, next) {
  try {
    const { instanceId, contacts } = req.body;

    const instance = await prisma.instance.findFirst({
      where: {
        id: instanceId,
        userId: req.user.id
      }
    });

    if (!instance) {
      return res.status(404).json({
        success: false,
        message: 'Instance not found'
      });
    }

    const results = {
      imported: 0,
      skipped: 0,
      errors: []
    };

    for (const contact of contacts) {
      try {
        const existing = await prisma.contact.findUnique({
          where: {
            instanceId_phone: {
              instanceId,
              phone: contact.phone
            }
          }
        });

        if (existing) {
          results.skipped++;
          continue;
        }

        await prisma.contact.create({
          data: {
            userId: req.user.id,
            instanceId,
            name: contact.name || contact.phone,
            phone: contact.phone,
            email: contact.email,
            company: contact.company,
            tags: JSON.stringify(contact.tags || []),
            source: 'import'
          }
        });

        results.imported++;
      } catch (e) {
        results.errors.push({
          phone: contact.phone,
          error: e.message
        });
      }
    }

    res.json({
      success: true,
      message: 'Import completed',
      data: results
    });
  } catch (error) {
    next(error);
  }
}

export async function bulkUpdateContacts(req, res, next) {
  try {
    const { contactIds, action, data } = req.body;

    if (!contactIds || !Array.isArray(contactIds) || contactIds.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Contact IDs required'
      });
    }

    let result;

    switch (action) {
      case 'block':
        result = await prisma.contact.updateMany({
          where: {
            id: { in: contactIds },
            userId: req.user.id
          },
          data: { isBlocked: true }
        });
        break;

      case 'unblock':
        result = await prisma.contact.updateMany({
          where: {
            id: { in: contactIds },
            userId: req.user.id
          },
          data: { isBlocked: false }
        });
        break;

      case 'star':
        result = await prisma.contact.updateMany({
          where: {
            id: { in: contactIds },
            userId: req.user.id
          },
          data: { isStarred: true }
        });
        break;

      case 'delete':
        result = await prisma.contact.deleteMany({
          where: {
            id: { in: contactIds },
            userId: req.user.id
          }
        });
        break;

      case 'addTags':
        result = await prisma.contact.updateMany({
          where: {
            id: { in: contactIds },
            userId: req.user.id
          },
          data: { tags: JSON.stringify(data.tags || []) }
        });
        break;

      default:
        return res.status(400).json({
          success: false,
          message: 'Invalid action'
        });
    }

    res.json({
      success: true,
      message: `Updated ${result.count} contacts`,
      data: { count: result.count }
    });
  } catch (error) {
    next(error);
  }
}
