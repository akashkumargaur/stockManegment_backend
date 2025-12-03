// File: reset-all-passwords.js
// Script to reset all user passwords to "admin@123"

const { PrismaClient } = require('@prisma/client');
const { createHmac, randomBytes } = require('node:crypto');

const prisma = new PrismaClient();

// Helper function to generate password hash (same as in controllers)
const generateHash = (salt, password) => {
    try {
        return createHmac("sha512", salt).update(password).digest("hex");
    } catch (error) {
        console.error(error);
        return "notfound";
    }
};

async function resetAllPasswords() {
    const newPassword = "admin@123";
    
    console.log('\n=== Resetting All User Passwords ===\n');
    console.log(`Target password: ${newPassword}\n`);

    try {
        // Get all users
        const users = await prisma.user.findMany({
            select: {
                id: true,
                userId: true,
                name: true,
                email: true,
                role: true,
            },
            orderBy: {
                userId: 'asc'
            }
        });

        if (users.length === 0) {
            console.log('No users found in the database.');
            await prisma.$disconnect();
            return;
        }

        console.log(`Found ${users.length} user(s) to update:\n`);

        // Update each user's password
        let successCount = 0;
        let errorCount = 0;

        for (const user of users) {
            try {
                // Generate new salt and hash the password
                const salt = randomBytes(32).toString("hex");
                const hashedPassword = generateHash(salt, newPassword);

                // Update the user's password
                await prisma.user.update({
                    where: { id: user.id },
                    data: {
                        password: hashedPassword,
                        salt: salt,
                        updatedAt: new Date()
                    }
                });

                console.log(`✅ Updated: ${user.name} (${user.userId}) - Role: ${user.role}`);
                successCount++;
            } catch (error) {
                console.error(`❌ Error updating ${user.userId}:`, error.message);
                errorCount++;
            }
        }

        console.log('\n=== Summary ===');
        console.log(`Total users: ${users.length}`);
        console.log(`Successfully updated: ${successCount}`);
        console.log(`Errors: ${errorCount}`);
        console.log(`\nAll passwords have been reset to: ${newPassword}`);
        console.log('⚠️  Please inform all users to change their passwords after logging in!');

    } catch (error) {
        console.error('Error resetting passwords:', error);
    } finally {
        await prisma.$disconnect();
    }
}

// Main execution
resetAllPasswords().catch((error) => {
    console.error('Fatal error:', error);
    process.exit(1);
});


