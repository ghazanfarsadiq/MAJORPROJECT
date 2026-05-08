const express = require('express')
const router = express.Router({ mergeParams: true });
const wrapAsync = require('../utils/wrapAsync.js');

const { validateReview, isLoggedIn, isReviewAuthor } = require('../middleware.js');
const { is } = require('express/lib/request.js');
const reviewController = require('../controllers/reviews.js');


// Review
//Post route for creating a new review for a listing

router.post('/', isLoggedIn, validateReview, wrapAsync(reviewController.createReview));

//Delete route for deleting a review

router.delete('/:reviewId', isLoggedIn, isReviewAuthor, wrapAsync(reviewController.deleteReview))

module.exports = router;