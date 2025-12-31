import { Router } from 'express';
import {
  getAllArticles,
  getArticleById,
  getArticleBySlug,
  createArticle,
  updateArticle,
  deleteArticle
} from '../controllers/articleController';

const router = Router();

router.get('/', getAllArticles);
router.get('/:id(\\d+)', getArticleById);
router.get('/slug/:slug', getArticleBySlug);
router.post('/', createArticle);
router.put('/:id', updateArticle);
router.delete('/:id', deleteArticle);

export default router;
