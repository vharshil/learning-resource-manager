import { Router } from 'express';
import {
  createResource,
  getResource,
  getResourceStats,
  listDueReviews,
  listResources,
  reviewResource,
  updateResourceStatus,
  updateResourceTakeaway,
} from '../controllers/resourceController.js';

const router = Router();

router.get('/', listResources);
router.post('/', createResource);
// These two must come before '/:id', otherwise "stats" would be read as an id.
router.get('/stats', getResourceStats);
router.get('/reviews', listDueReviews);
router.get('/:id', getResource);
router.patch('/:id/status', updateResourceStatus);
router.patch('/:id/takeaway', updateResourceTakeaway);
router.post('/:id/reviews', reviewResource);

export default router;
