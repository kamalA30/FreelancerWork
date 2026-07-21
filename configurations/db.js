

const { MongoClient } = require('mongodb');



const dbConnect = (collectionName, cb) => {
    MongoClient.connect(url)
        .then(async (client) => {
            try {
                const db = client.db('FreelancerWork').collection(collectionName);
                await cb(db);
            } catch (error) {
                console.error('Operation error:', error);
            } finally {
                client.close();
            }
        })
        .catch((error) => {
            console.error('Connection error:', error);
        });
};

module.exports = dbConnect;
