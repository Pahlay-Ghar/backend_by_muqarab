import { Request, Response, Router } from 'express';
import { UserService } from './users.service';
import passport from 'passport';

const router = Router();
const userService = new UserService();

router.get('/profile', passport.authenticate('jwt', { session: false }), async (req: Request, res: Response) => {
    try {
        const userId = (req as any).user.id;
        const profile = await userService.getProfile(userId);
        res.json(profile);
    } catch (error: any) {
        res.status(500).json({ error: error.message });
    }
});

router.post('/verification', passport.authenticate('jwt', { session: false }), async (req: Request, res: Response) => {
    try {
        const userId = (req as any).user.id;
        const { document_url, document_type } = req.body;
        const result = await userService.uploadVerificationDocument(userId, document_url, document_type);
        res.json(result);
    } catch (error: any) {
        res.status(400).json({ error: error.message });
    }
});

export default router;
