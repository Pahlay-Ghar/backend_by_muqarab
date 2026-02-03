import { Request, Response } from 'express';
import { PropertyService } from './properties.service';

const propertyService = new PropertyService();

export class PropertyController {
    async create(req: Request, res: Response) {
        try {
            // Assuming user is attached to req by auth middleware
            const seller_id = (req as any).user?.id;
            if (!seller_id) return res.status(401).json({ error: 'Unauthorized' });

            const result = await propertyService.createProperty({ ...req.body, seller_id });
            res.status(201).json(result);
        } catch (error: any) {
            console.error(error);
            res.status(400).json({ error: error.message });
        }
    }

    async getOne(req: Request, res: Response) {
        try {
            const { id } = req.params as { id: string };
            const property = await propertyService.getPropertyById(id);
            if (!property) return res.status(404).json({ error: 'Property not found' });
            res.json(property);
        } catch (error: any) {
            res.status(500).json({ error: error.message });
        }
    }

    async search(req: Request, res: Response) {
        try {
            const { lat, lng, radius, minPrice, maxPrice } = req.query;

            if (!lat || !lng) {
                return res.status(400).json({ error: 'Latitude and Longitude required' });
            }

            const results = await propertyService.findPropertiesInRadius(
                parseFloat(lat as string),
                parseFloat(lng as string),
                parseFloat(radius as string) || 10 // default 10km
            );

            res.json(results);
        } catch (error: any) {
            res.status(500).json({ error: error.message });
        }
    }
}
