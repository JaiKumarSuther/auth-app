const mongoose = require('mongoose');
require('dotenv').config();

const MONGODB_URL = process.env.MONGODB_URL;

exports.connectDB = () => {
    mongoose.connect(MONGODB_URL)
    .then(() => console.log('db connected successfully'))
    .catch((error) => {
        console.log('db connection issues');
        console.error(error);
        process.exit(1);
    })
}