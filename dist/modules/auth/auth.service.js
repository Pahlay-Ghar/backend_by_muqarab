"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AuthService = void 0;
const database_1 = require("../../config/database");
const bcrypt_1 = __importDefault(require("bcrypt"));
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const SALT_ROUNDS = 10;
const JWT_SECRET = process.env.JWT_SECRET || 'secret';
class AuthService {
    async register(data) {
        const hashedPassword = await bcrypt_1.default.hash(data.password, SALT_ROUNDS);
        // Check if user exists
        const existingUser = await database_1.prisma.user.findFirst({
            where: {
                OR: [{ email: data.email }, { phone: data.phone }]
            }
        });
        if (existingUser) {
            throw new Error('User with this email or phone already exists');
        }
        const user = await database_1.prisma.user.create({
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
    async login(email, password) {
        const user = await database_1.prisma.user.findUnique({ where: { email } });
        if (!user) {
            throw new Error('Invalid credentials');
        }
        const isValid = await bcrypt_1.default.compare(password, user.password_hash);
        if (!isValid) {
            throw new Error('Invalid credentials');
        }
        return this.generateToken(user);
    }
    generateToken(user) {
        const payload = {
            id: user.id,
            email: user.email,
            role: user.user_type,
        };
        const token = jsonwebtoken_1.default.sign(payload, JWT_SECRET, { expiresIn: '7d' });
        return { user: { id: user.id, email: user.email, name: user.name, role: user.user_type }, token };
    }
}
exports.AuthService = AuthService;
