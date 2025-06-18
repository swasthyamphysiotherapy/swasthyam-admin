const { Storage } = require('@google-cloud/storage');
const path = require('path');

async function configureCORS() {
  try {
    // Initialize Google Cloud Storage
    const storage = new Storage({
      projectId: 'testproject-e6d98',
      // Note: You may need to set GOOGLE_APPLICATION_CREDENTIALS environment variable
      // or provide keyFilename if authentication is required
    });

    // Get the bucket
    const bucketName = 'testproject-e6d98.appspot.com';
    const bucket = storage.bucket(bucketName);

    // CORS configuration
    const corsConfiguration = [
      {
        origin: ['*'],
        method: ['GET', 'HEAD', 'PUT', 'POST', 'DELETE'],
        responseHeader: ['Content-Type', 'Authorization'],
        maxAgeSeconds: 3600,
      },
    ];

    // Set CORS configuration
    await bucket.setCorsConfiguration(corsConfiguration);
    
    console.log(`CORS configuration successfully applied to bucket: ${bucketName}`);
    console.log('Configuration:', JSON.stringify(corsConfiguration, null, 2));
  } catch (error) {
    console.error('Error configuring CORS:', error);
    
    if (error.message.includes('authentication')) {
      console.log('\nAuthentication Error:');
      console.log('You need to authenticate with Google Cloud. Try one of these options:');
      console.log('1. Run: gcloud auth application-default login');
      console.log('2. Set GOOGLE_APPLICATION_CREDENTIALS environment variable');
      console.log('3. Use a service account key file');
    }
  }
}

configureCORS();
