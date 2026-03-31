/**
 * LibraryOS — Database Seed Script
 * Run: npm run seed
 *
 * Creates:
 *   Admin:     admin@libraryos.com     / Admin@123
 *   Librarian: librarian@libraryos.com / Librarian@123
 *   Student:   student@libraryos.com   / Student@123  (pre-approved)
 * And seeds 20 sample books.
 */

const mongoose = require('mongoose');
const dotenv = require('dotenv');
dotenv.config();

const User = require('../models/User');
const Book = require('../models/Book');

const MONGO_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/libraryos';

const sampleBooks = [
  { title: 'Clean Code', author: 'Robert C. Martin', isbn: '9780132350884', category: 'Programming', quantity: 5, description: 'A handbook of agile software craftsmanship.' },
  { title: 'The Pragmatic Programmer', author: 'Andrew Hunt, David Thomas', isbn: '9780135957059', category: 'Programming', quantity: 4, description: 'Your journey to mastery.' },
  { title: 'Design Patterns', author: 'Gang of Four', isbn: '9780201633610', category: 'Programming', quantity: 3, description: 'Elements of reusable object-oriented software.' },
  { title: 'Introduction to Algorithms', author: 'Thomas H. Cormen', isbn: '9780262033848', category: 'Computer Science', quantity: 6, description: 'Comprehensive introduction to algorithms.' },
  { title: 'The Great Gatsby', author: 'F. Scott Fitzgerald', isbn: '9780743273565', category: 'Fiction', quantity: 8, description: 'A story of decadence and excess.' },
  { title: 'To Kill a Mockingbird', author: 'Harper Lee', isbn: '9780061935466', category: 'Fiction', quantity: 7, description: 'A novel about racial injustice and moral growth.' },
  { title: '1984', author: 'George Orwell', isbn: '9780451524935', category: 'Dystopian', quantity: 10, description: 'A dystopian social science fiction novel.' },
  { title: 'Sapiens', author: 'Yuval Noah Harari', isbn: '9780062316097', category: 'History', quantity: 5, description: 'A brief history of humankind.' },
  { title: 'Atomic Habits', author: 'James Clear', isbn: '9780735211292', category: 'Self-Help', quantity: 6, description: 'An easy way to build good habits.' },
  { title: 'The Lean Startup', author: 'Eric Ries', isbn: '9780307887894', category: 'Business', quantity: 4, description: 'How constant innovation creates successful businesses.' },
  { title: 'Deep Work', author: 'Cal Newport', isbn: '9781455586691', category: 'Self-Help', quantity: 5, description: 'Rules for focused success in a distracted world.' },
  { title: 'JavaScript: The Good Parts', author: 'Douglas Crockford', isbn: '9780596517748', category: 'Programming', quantity: 4, description: 'Unearthing the excellence in JavaScript.' },
  { title: 'Python Crash Course', author: 'Eric Matthes', isbn: '9781593279288', category: 'Programming', quantity: 6, description: 'A hands-on, project-based introduction to programming.' },
  { title: 'The Hitchhiker\'s Guide to the Galaxy', author: 'Douglas Adams', isbn: '9780345391803', category: 'Science Fiction', quantity: 5, description: 'A comedic science fiction series.' },
  { title: 'Dune', author: 'Frank Herbert', isbn: '9780441013593', category: 'Science Fiction', quantity: 4, description: 'Epic science fiction novel set in a distant future.' },
  { title: 'Thinking, Fast and Slow', author: 'Daniel Kahneman', isbn: '9780374533557', category: 'Psychology', quantity: 5, description: 'Exploring the two systems that drive the way we think.' },
  { title: 'The Power of Now', author: 'Eckhart Tolle', isbn: '9781577314806', category: 'Philosophy', quantity: 3, description: 'A guide to spiritual enlightenment.' },
  { title: 'Zero to One', author: 'Peter Thiel', isbn: '9780804139021', category: 'Business', quantity: 4, description: 'Notes on startups, or how to build the future.' },
  { title: 'A Brief History of Time', author: 'Stephen Hawking', isbn: '9780553380163', category: 'Science', quantity: 5, description: 'From the big bang to black holes.' },
  { title: 'The Art of War', author: 'Sun Tzu', isbn: '9781599869773', category: 'Philosophy', quantity: 8, description: 'Ancient Chinese military treatise.' },
];

const seed = async () => {
  try {
    await mongoose.connect(MONGO_URI);
    console.log('✅ Connected to MongoDB\n');

    // ── Users ──────────────────────────────────────────────────────────────
    const accounts = [
      {
        name: 'Super Admin',
        email: 'admin@libraryos.com',
        password: 'Admin@123',
        role: 'admin',
        approved: true,
      },
      {
        name: 'Head Librarian',
        email: 'librarian@libraryos.com',
        password: 'Librarian@123',
        role: 'librarian',
        approved: true,
      },
      {
        name: 'Demo Student',
        email: 'student@libraryos.com',
        password: 'Student@123',
        role: 'student',
        rollNumber: 'CS2024001',
        approved: true,
      },
    ];

    for (const acc of accounts) {
      const exists = await User.findOne({ email: acc.email });
      if (exists) {
        console.log(`⏭  ${acc.role} already exists: ${acc.email}`);
      } else {
        await User.create(acc);
        console.log(`✅ Created ${acc.role}: ${acc.email}`);
      }
    }

    // ── Books ──────────────────────────────────────────────────────────────
    console.log('\n📚 Seeding books...');
    let booksAdded = 0;
    let booksSkipped = 0;
    for (const book of sampleBooks) {
      const exists = await Book.findOne({ isbn: book.isbn });
      if (exists) {
        booksSkipped++;
      } else {
        await Book.create({ ...book, available: book.quantity });
        booksAdded++;
      }
    }
    console.log(`✅ Books added: ${booksAdded}, skipped (already exist): ${booksSkipped}`);

    console.log('\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('🎉 Seed complete! Default login credentials:\n');
    console.log('  👑 Admin      → admin@libraryos.com       / Admin@123');
    console.log('  📋 Librarian  → librarian@libraryos.com   / Librarian@123');
    console.log('  🎓 Student    → student@libraryos.com     / Student@123');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');

    await mongoose.disconnect();
    process.exit(0);
  } catch (err) {
    console.error('❌ Seed failed:', err.message);
    process.exit(1);
  }
};

seed();
