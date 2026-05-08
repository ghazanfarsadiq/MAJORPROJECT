const express = require('express')
const router = express.Router();
const User = require('../models/user.js');
const wrapAsync = require('../utils/wrapAsync');
const passport = require('passport');
const { saveRedirectTo } = require('../middleware.js');

const userController = require('../controllers/users.js');

router
    .route('/signup')
    // render the signup form
    .get( userController.renderSignupForm)
    // handle the signup form submission
    .post(wrapAsync(userController.signup));

router
    .route('/login')
    // render the login form
    .get( userController.renderLoginForm)
    // handle the login form submission
    .post(saveRedirectTo, passport.authenticate('local', { failureFlash: true, failureRedirect: '/login' }), userController.login);


router.get('/logout',saveRedirectTo, userController.logOut);

module.exports = router;