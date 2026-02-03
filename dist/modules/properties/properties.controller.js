"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.PropertyController = void 0;
const properties_service_1 = require("./properties.service");
const propertyService = new properties_service_1.PropertyService();
class PropertyController {
    async create(req, res) {
        var _a;
        try {
            // Assuming user is attached to req by auth middleware
            const seller_id = (_a = req.user) === null || _a === void 0 ? void 0 : _a.id;
            if (!seller_id)
                return res.status(401).json({ error: 'Unauthorized' });
            const result = await propertyService.createProperty({ ...req.body, seller_id });
            res.status(201).json(result);
        }
        catch (error) {
            console.error(error);
            res.status(400).json({ error: error.message });
        }
    }
    async getOne(req, res) {
        try {
            const { id } = req.params;
            const property = await propertyService.getPropertyById(id);
            if (!property)
                return res.status(404).json({ error: 'Property not found' });
            res.json(property);
        }
        catch (error) {
            res.status(500).json({ error: error.message });
        }
    }
    async search(req, res) {
        try {
            const { lat, lng, radius, minPrice, maxPrice } = req.query;
            if (!lat || !lng) {
                return res.status(400).json({ error: 'Latitude and Longitude required' });
            }
            const results = await propertyService.findPropertiesInRadius(parseFloat(lat), parseFloat(lng), parseFloat(radius) || 10 // default 10km
            );
            res.json(results);
        }
        catch (error) {
            res.status(500).json({ error: error.message });
        }
    }
}
exports.PropertyController = PropertyController;
