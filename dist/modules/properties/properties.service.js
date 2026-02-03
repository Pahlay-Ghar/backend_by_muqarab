"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.PropertyService = void 0;
const database_1 = require("../../config/database");
class PropertyService {
    // Create property with PostGIS location
    async createProperty(data) {
        const { seller_id, title, description, price, area_sqft, bedrooms, bathrooms, lat, lng, address, city, province } = data;
        // We use a raw query to insert the geometry data
        // Note: This requires correct SQL syntax for PostGIS
        const result = await database_1.prisma.$queryRaw `
      INSERT INTO "properties" (
        "id", "seller_id", "title", "description", "price", "area_sqft", 
        "bedrooms", "bathrooms", "location", "address", "city", "province", 
        "status", "verification_status", "listed_at", "updated_at"
      ) VALUES (
        gen_random_uuid(), ${seller_id}, ${title}, ${description}, ${price}, ${area_sqft},
        ${bedrooms}, ${bathrooms}, ST_SetSRID(ST_MakePoint(${lng}, ${lat}), 4326), ${address}, ${city}, ${province},
        'ACTIVE', 'UNVERIFIED', NOW(), NOW()
      )
      RETURNING *;
    `;
        return result;
    }
    async getPropertyById(id) {
        // For reading, we might need to cast geometry to text or GeoJSON if we want to return it
        // But currently Prisma client might skip the unsupported field or return it as is.
        // Let's use finding by ID regularly, but we might miss location data unless we select raw.
        return database_1.prisma.property.findUnique({
            where: { id },
            include: {
                images: true,
                seller: {
                    select: { id: true, name: true, email: true, verification_status: true }
                }
            }
        });
    }
    // Geospatial Search within Radius (km)
    async findPropertiesInRadius(lat, lng, radiusKm, filters) {
        /*
         ST_DWithin uses meters for SRID 4326 if cast to geography, or degrees if geometry.
         Best practice: Cast to geography for accurate distance in meters.
         Radius in meters = radiusKm * 1000
       */
        const radiusMeters = radiusKm * 1000;
        // Base query wrapper
        // Note: building dynamic raw queries with Prisma is tricky. 
        // Ideally we'd use a query builder, but for MVP we use basic raw query with fixed params or minimal composition.
        // Simplified raw query for demo
        const result = await database_1.prisma.$queryRaw `
      SELECT 
        p.*, 
        ST_Distance(
          p.location::geography, 
          ST_SetSRID(ST_MakePoint(${lng}, ${lat}), 4326)::geography
        ) as distance_meters
      FROM "properties" p
      WHERE ST_DWithin(
        p.location::geography,
        ST_SetSRID(ST_MakePoint(${lng}, ${lat}), 4326)::geography,
        ${radiusMeters}
      )
      AND p.status = 'ACTIVE'
      ORDER BY distance_meters ASC
      LIMIT 50;
    `;
        return result;
    }
    async uploadImages(propertyId, imageUrls) {
        const data = imageUrls.map((url, index) => ({
            property_id: propertyId,
            image_url: url,
            display_order: index,
            is_primary: index === 0
        }));
        return database_1.prisma.propertyImage.createMany({
            data
        });
    }
}
exports.PropertyService = PropertyService;
