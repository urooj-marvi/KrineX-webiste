/**
 * Check existing users in the database
 */

const { User, initDB } = require('./db');

async function checkUsers() {
  try {
    await initDB();
    
    const users = await User.findAll();
    console.log(`\n📊 Total users in database: ${users.length}\n`);
    
    if (users.length > 0) {
      console.log('Users:');
      users.forEach((user, index) => {
        console.log(`${index + 1}. Email: ${user.email}, Role: ${user.role}, Name: ${user.fullName}`);
      });
    } else {
      console.log('No users found in database');
    }
    
    process.exit(0);
  } catch (error) {
    console.error('Error:', error);
    process.exit(1);
  }
}

checkUsers();
