const sqlite3 = require('sqlite3').verbose();
const bcrypt = require('bcryptjs');

const db = new sqlite3.Database('./database.sqlite');

console.log('🔄 Restauration des données de test...');

// Fonction pour créer des utilisateurs de test
async function createTestUsers() {
    return new Promise((resolve, reject) => {
        const users = [
            {
                email: 'admin@larguerlesamar.com',
                password: 'admin123',
                firstName: 'Administrateur',
                lastName: 'Principal',
                role: 'admin',
                company: 'Larguer Les Amar',
                phone: '514-123-4567'
            },
            {
                email: 'client1@test.com',
                password: 'password123',
                firstName: 'Jean',
                lastName: 'Dupont',
                role: 'customer',
                company: 'Aquarium Plus',
                phone: '514-234-5678'
            },
            {
                email: 'client2@test.com',
                password: 'password123',
                firstName: 'Marie',
                lastName: 'Martin',
                role: 'customer',
                company: 'Poissons Expert',
                phone: '514-345-6789'
            },
            {
                email: 'client3@test.com',
                password: 'password123',
                firstName: 'Pierre',
                lastName: 'Rousseau',
                role: 'customer',
                company: 'Aqua World',
                phone: '514-456-7890'
            },
            {
                email: 'client4@test.com',
                password: 'password123',
                firstName: 'Sophie',
                lastName: 'Leblanc',
                role: 'customer',
                company: 'Fish Paradise',
                phone: '514-567-8901'
            },
            {
                email: 'client5@test.com',
                password: 'password123',
                firstName: 'Michel',
                lastName: 'Tremblay',
                role: 'customer',
                company: 'Aquarium Design',
                phone: '514-678-9012'
            },
            {
                email: 'client6@test.com',
                password: 'password123',
                firstName: 'Anne',
                lastName: 'Dufour',
                role: 'customer',
                company: 'Marine Life',
                phone: '514-789-0123'
            },
            {
                email: 'client7@test.com',
                password: 'password123',
                firstName: 'David',
                lastName: 'Gagnon',
                role: 'customer',
                company: 'Tropical Fish',
                phone: '514-890-1234'
            }
        ];

        let completed = 0;
        users.forEach(async (user, index) => {
            const hashedPassword = await bcrypt.hash(user.password, 10);
            
            db.run(`INSERT OR REPLACE INTO users (
                email, password, firstName, lastName, role, company, phone,
                address, city, province, postalCode, createdAt
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, datetime('now'))`, [
                user.email, hashedPassword, user.firstName, user.lastName, user.role,
                user.company, user.phone, '123 Rue Test', 'Montréal', 'QC', 'H1H 1H1'
            ], (err) => {
                if (err) {
                    console.error('Erreur création utilisateur:', err);
                } else {
                    console.log(`✅ Utilisateur créé: ${user.firstName} ${user.lastName} (${user.email})`);
                }
                completed++;
                if (completed === users.length) {
                    resolve();
                }
            });
        });
    });
}

// Fonction pour créer des commandes de test
function createTestOrders() {
    return new Promise((resolve, reject) => {
        const orders = [
            { userId: 2, total: 45.98, status: 'delivered' },
            { userId: 3, total: 129.99, status: 'processing' },
            { userId: 4, total: 78.95, status: 'shipped' },
            { userId: 5, total: 234.97, status: 'delivered' },
            { userId: 6, total: 92.47, status: 'pending' }
        ];

        let completed = 0;
        orders.forEach((order, index) => {
            db.run(`INSERT INTO orders (
                userId, total, status, createdAt
            ) VALUES (?, ?, ?, datetime('now'))`, [
                order.userId, order.total, order.status
            ], (err) => {
                if (err) {
                    console.error('Erreur création commande:', err);
                } else {
                    console.log(`✅ Commande créée: #${index + 1} - ${order.total}$ (${order.status})`);
                }
                completed++;
                if (completed === orders.length) {
                    resolve();
                }
            });
        });
    });
}

// Exécution
async function restore() {
    try {
        await createTestUsers();
        console.log('\n🛒 Création des commandes de test...');
        await createTestOrders();
        
        console.log('\n📊 Vérification finale:');
        db.get("SELECT COUNT(*) as count FROM users", (err, row) => {
            console.log(`  - Utilisateurs: ${row.count}`);
        });
        
        db.get("SELECT COUNT(*) as count FROM orders", (err, row) => {
            console.log(`  - Commandes: ${row.count}`);
        });
        
        db.get("SELECT COUNT(*) as count FROM products", (err, row) => {
            console.log(`  - Produits: ${row.count}`);
            
            setTimeout(() => {
                db.close();
                console.log('\n🎉 Restauration terminée !');
            }, 500);
        });
        
    } catch (error) {
        console.error('Erreur durant la restauration:', error);
        db.close();
    }
}

restore();
