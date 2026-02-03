import { PrismaClient } from '@prisma/client';

const DATABASE_URL = "postgresql://postgres:password123@127.0.0.1:5433/pehlay_ghar?schema=public";

console.log("Testing connection to:", DATABASE_URL);

const prisma = new PrismaClient({
    datasources: {
        db: {
            url: DATABASE_URL,
        },
    },
});

async function main() {
    try {
        console.log("Connecting...");
        await prisma.$connect();
        console.log("Connected successfully!");
        const result = await prisma.$queryRaw`SELECT 1 as result`;
        console.log("Query result:", result);
    } catch (e) {
        console.error("Connection failed:", e);
    } finally {
        await prisma.$disconnect();
    }
}

main();
