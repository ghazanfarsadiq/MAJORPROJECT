const express = require('express')
const router = express.Router();
const wrapAsync = require('../utils/wrapAsync.js');
const Listing = require('../models/listing.js');
const { isLoggedIn, isOwner, validateListing } = require('../middleware.js');
const { is } = require('express/lib/request.js');
const listingController = require('../controllers/listing.js');
const multer  = require('multer')
const { storage } = require('../cloudConfig.js');
const upload = multer({ storage })

router
    .route('/') 
    //listing route
    .get( wrapAsync(listingController.index))
    //create new listing
    .post(isLoggedIn, validateListing, upload.single('image'), wrapAsync(listingController.createListing))
    

// new listing route

router.get('/new', isLoggedIn, listingController.renderNewForm)

router.route('/:id')
    //show listing details
    .get( wrapAsync(listingController.showListing))
    //update listing
    .put( isLoggedIn, isOwner,upload.single('image'), validateListing, wrapAsync(listingController.updateListing))
    //delete listing
    .delete( isLoggedIn, isOwner, wrapAsync(listingController.deleteListing))


//edit listing route  

router.get('/:id/edit', isLoggedIn, isOwner, wrapAsync(listingController.renderEditForm))





module.exports = router;