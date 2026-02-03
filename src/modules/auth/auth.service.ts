import { prisma } from '../../config/database';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { User, UserType } from '@prisma/client';

const SALT_ROUNDS = 10;
const JWT_SECRET = process.env.JWT_SECRET || 'secret';

export class AuthService {
    async register(data: { email: string; phone: string; password: string; name: string; user_type?: UserType }) {
        const hashedPassword = await bcrypt.hash(data.password, SALT_ROUNDS);

        // Check if user exists
        const existingUser = await prisma.user.findFirst({
            where: {
                OR: [{ email: data.email }, { phone: data.phone }]
            }
        });

        if (existingUser) {
            throw new Error('User with this email or phone already exists');
        }

        const user = await prisma.user.create({
            data: {
                email: data.email,
                phone: data.phone,
                password_hash: hashedPassword,
                name: data.name,
                user_type: data.user_type || 'BUYER',
            }
        });

        return this.generateToken(user);
    }

    async login(email: string, password: string) {
        const user = await prisma.user.findUnique({ where: { email } });
        if (!user) {
            throw new Error('Invalid credentials');
        }

        const isValid = await bcrypt.compare(password, user.password_hash);
        if (!isValid) {
            throw new Error('Invalid credentials');
        }

        return this.generateToken(user);
    }

    private generateToken(user: User) {
        const payload = {
            id: user.id,
            email: user.email,
            role: user.user_type,
        };
        const token = jwt.sign(payload, JWT_SECRET, { expiresIn: '7d' });
        return { user: { id: user.id, email: user.email, name: user.name, role: user.user_type }, token };
    }
}
