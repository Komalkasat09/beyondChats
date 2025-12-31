import { Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export const getAllArticles = async (req: Request, res: Response) => {
  try {
    const { isUpdated, limit, offset } = req.query;
    
    const where: any = {};
    if (isUpdated !== undefined) {
      where.isUpdated = isUpdated === 'true';
    }
    
    const articles = await prisma.article.findMany({
      where,
      orderBy: { publishDate: 'desc' },
      take: limit ? parseInt(limit as string) : undefined,
      skip: offset ? parseInt(offset as string) : undefined,
      include: {
        originalArticle: true,
        updatedVersions: true
      }
    });
    
    res.json(articles);
  } catch (error) {
    console.error('Error fetching articles:', error);
    res.status(500).json({ error: 'Failed to fetch articles' });
  }
};

export const getArticleById = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    
    const article = await prisma.article.findUnique({
      where: { id: parseInt(id) },
      include: {
        originalArticle: true,
        updatedVersions: true
      }
    });
    
    if (!article) {
      return res.status(404).json({ error: 'Article not found' });
    }
    
    res.json(article);
  } catch (error) {
    console.error('Error fetching article:', error);
    res.status(500).json({ error: 'Failed to fetch article' });
  }
};

export const getArticleBySlug = async (req: Request, res: Response) => {
  try {
    const { slug } = req.params;
    
    const article = await prisma.article.findUnique({
      where: { slug },
      include: {
        originalArticle: true,
        updatedVersions: true
      }
    });
    
    if (!article) {
      return res.status(404).json({ error: 'Article not found' });
    }
    
    res.json(article);
  } catch (error) {
    console.error('Error fetching article:', error);
    res.status(500).json({ error: 'Failed to fetch article' });
  }
};

export const createArticle = async (req: Request, res: Response) => {
  try {
    const article = await prisma.article.create({
      data: req.body
    });
    
    res.status(201).json(article);
  } catch (error) {
    console.error('Error creating article:', error);
    res.status(500).json({ error: 'Failed to create article' });
  }
};

export const updateArticle = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    
    const article = await prisma.article.update({
      where: { id: parseInt(id) },
      data: req.body
    });
    
    res.json(article);
  } catch (error) {
    console.error('Error updating article:', error);
    res.status(500).json({ error: 'Failed to update article' });
  }
};

export const deleteArticle = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    
    await prisma.article.delete({
      where: { id: parseInt(id) }
    });
    
    res.status(204).send();
  } catch (error) {
    console.error('Error deleting article:', error);
    res.status(500).json({ error: 'Failed to delete article' });
  }
};
