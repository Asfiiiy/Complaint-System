const jwt = require('jsonwebtoken');
require('dotenv').config({ path: '/root/complaint_system/Complain System/backend/.env' });

const token = jwt.sign({
    id: "test-id",
    role: "MASTER",
    name: "Test",
    email: "test@test.com",
    department: "SUPPORT"
}, process.env.JWT_SECRET, { expiresIn: '1h' });

const axios = require('axios');

(async () => {
    try {
        const res = await axios.patch('http://localhost:5005/api/complaints/6aee48d0-5927-42c0-b96f-1749ccb2d146',
            { status: "IN_PROGRESS" },
            { headers: { Authorization: `Bearer ${token}` } }
        );
        console.log('SUCCESS:', res.data);
    } catch (err) {
        console.error('ERROR RESPONSE:', err.response?.status, err.response?.data);
    }
})();
