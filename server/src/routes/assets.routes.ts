import { Router } from 'express';
import { getAllAssets, getAssetById, getAssetHistory } from '../controllers/assets.controller';
import { validateId, validateAssetHistory } from '../middleware/validation.middleware';

const router = Router();

router.get('/', getAllAssets);
router.get('/history', validateAssetHistory, getAssetHistory);
router.get('/:id', validateId, getAssetById);

export default router;


