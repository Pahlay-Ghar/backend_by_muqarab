import { Router } from 'express';
import { PropertyController } from './properties.controller';
import passport from 'passport';

const router = Router();
const propertyController = new PropertyController();

// Public routes
router.get('/search', propertyController.search);
router.get('/:id', propertyController.getOne);

// Protected routes
router.post('/', passport.authenticate('jwt', { session: false }), propertyController.create);

export default router;
