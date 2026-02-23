require('dotenv').config();
const { connect } = require('mongoose');
const UserModel = require('./models/userModel');
const bcrypt = require('bcryptjs');

connect(process.env.MONGO_URL, { dbName: 'social_media' })
    .then(async () => {
        console.log("Connected to DB");
        const email = 'bezawit@gmail.com';
        const newPassword = 'password123';

        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(newPassword, salt);

        const result = await UserModel.findOneAndUpdate(
            { email: email.toLowerCase() },
            { password: hashedPassword },
            { new: true }
        );

        if (result) {
            console.log(`✅ Password successfully reset for ${email}`);
            console.log(`New Password: ${newPassword}`);
        } else {
            console.log(`❌ User with email ${email} not found.`);
        }
        process.exit(0);
    })
    .catch(err => {
        console.error(err);
        process.exit(1);
    });
