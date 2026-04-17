const http = require('http');

async function testConfigEndpoint() {
  console.log('\n🧪 Testing /api/config/battery endpoint...\n');

  // First check if server is running
  try {
    await new Promise((resolve, reject) => {
      const req = http.get('http://localhost:5000', (res) => {
        resolve();
      });
      req.on('error', reject);
      req.setTimeout(2000, () => {
        req.destroy();
        reject(new Error('Timeout'));
      });
    });
    console.log('✅ Backend server is running on port 5000\n');
  } catch (error) {
    console.log('❌ Backend server is NOT running!');
    console.log('   Start it with: npm start\n');
    process.exit(1);
  }

  // Test the config endpoint (without auth - will get 401 but that's ok)
  try {
    await new Promise((resolve, reject) => {
      const req = http.get('http://localhost:5000/api/config/battery', (res) => {
        console.log(`Status: ${res.statusCode}`);
        
        if (res.statusCode === 401) {
          console.log('✅ Endpoint exists (401 = needs authentication)');
          console.log('   This is correct - endpoint is working!\n');
          resolve();
        } else if (res.statusCode === 404) {
          console.log('❌ Endpoint NOT FOUND (404)');
          console.log('   Backend needs to be restarted!\n');
          reject(new Error('Endpoint not found'));
        } else {
          console.log(`✅ Endpoint responded with status ${res.statusCode}\n`);
          resolve();
        }
      });
      req.on('error', reject);
      req.setTimeout(2000, () => {
        req.destroy();
        reject(new Error('Timeout'));
      });
    });
  } catch (error) {
    console.log('❌ Error testing endpoint:', error.message);
    process.exit(1);
  }

  console.log('═══════════════════════════════════════════════════════════');
  console.log('✅ TEST COMPLETE\n');
  console.log('The endpoint exists and is working.');
  console.log('The issue is that the frontend cannot load the config.\n');
  console.log('Possible reasons:');
  console.log('1. You are not logged in (token expired)');
  console.log('2. Frontend is getting 401 error');
  console.log('3. Frontend error is being caught silently\n');
  console.log('Check browser console for errors!\n');
  
  process.exit(0);
}

testConfigEndpoint();
