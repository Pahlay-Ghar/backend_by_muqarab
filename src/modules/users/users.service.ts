import { prisma } from '../../config/database';
import { VerificationStatus } from '@prisma/client';

export class UserService {
    async getProfile(userId: string) {
        return prisma.user.findUnique({
            where: { id: userId },
            include: {
                properties: true,
                verification_docs: true
            }
        });
    }

    async uploadVerificationDocument(userId: string, docUrl: string, docType: string) {
        const doc = await prisma.verificationDocument.create({
            data: {
                user_id: userId,
                document_url: docUrl,
                document_type: docType,
                status: 'PENDING'
            }
        });

        // Update user status to PENDING if not already
        await prisma.user.update({
            where: { id: userId },
            data: { verification_status: 'PENDING' }
        });

        return doc;
    }
}
