"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.UserService = void 0;
const database_1 = require("../../config/database");
class UserService {
    async getProfile(userId) {
        return database_1.prisma.user.findUnique({
            where: { id: userId },
            include: {
                properties: true,
                verification_docs: true
            }
        });
    }
    async uploadVerificationDocument(userId, docUrl, docType) {
        const doc = await database_1.prisma.verificationDocument.create({
            data: {
                user_id: userId,
                document_url: docUrl,
                document_type: docType,
                status: 'PENDING'
            }
        });
        // Update user status to PENDING if not already
        await database_1.prisma.user.update({
            where: { id: userId },
            data: { verification_status: 'PENDING' }
        });
        return doc;
    }
}
exports.UserService = UserService;
