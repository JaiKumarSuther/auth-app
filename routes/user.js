const express = require('express');
const router = express.Router();

const { signup, login } = require('../controllers/Auth');
const { auth, isStudent, isAdmin } = require('../middlewares/auth');

router.post('/login', login);
router.post('/signup', signup);

//testing route for single middleware
router.get('/test', auth, (_req, res) => {
    res.json({
        success: true,
        message: 'welcome to the protected route for tests' 
    })
})

// protected routes
router.get("/student", auth, isStudent, (_req, res) => {
    res.json({
        success: true,
        message: 'welcome to the protected route for Students' 
    })
})

router.get("/admin", auth, isAdmin, (_req, res) => {
    res.json({
        success: true,
        message: 'welcome to the protected route for Admin' 
    })
})

module.exports = router;