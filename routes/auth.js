var express = require('express');
var router = express.Router();
const bcrypt = require('bcrypt');


router.get('/register', function(req, res, next) {
  res.render('register');
});
const User = require('../models/users');
router.post('/register', async function(req, res, next) {
  const { email, password } = req.body;
 
  const existing = await User.findOne({ email: email });
 if (existing) {
    return res.render('register', { message: 'Email already exists' });
  }
  const user = new User({ email:email, password:password });
  await user.save();

  res.redirect('/auth/login');
});

router.get('/login', function(req, res) {
    res.render('login', { message: null });
});


router.post('/login', async function(req, res, next) {
    try {
        const { email, password } = req.body;

       
        const user = await User.findOne({ email: email });
        if (!user) {
            return res.render('login', { message: 'Invalid email or password' });
        }

        
        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
            return res.render('login', { message: 'Invalid email or password' });
        }

        req.session.userId = user._id;
        res.redirect('/auth/dashboard');
        
    } catch (error) {
        next(error); 
    }
});


router.get('/dashboard', function(req, res) {
    if (!req.session.userId) {
        return res.redirect('/login'); 
    }
    res.render('dashboard');
});

module.exports = router;