require('dotenv').config();
const { connect } = require('mongoose');
const UserModel = require('./models/userModel');

connect(process.env.MONGO_URL, { dbName: 'social_media' })
    .then(async () => {
        console.log("Connected to DB");
        const users = await UserModel.find({}, 'email fullName password');
        console.log("All registered users (with exact quotes):");
        users.forEach(u => {
            console.log(` - Name: "${u.fullName}", Email: "${u.email}", PassHash: "${u.password.substring(0, 10)}..."`);
        });
        process.exit(0);
    })
    .catch(err => {
        console.error(err);
        process.exit(1);
    });
