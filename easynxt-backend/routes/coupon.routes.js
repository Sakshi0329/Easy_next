const express = require('express');
const router = express.Router();
const couponController = require('../controllers/couponController');

// Coupon routes
router.get('/', couponController.getAllCoupons);
router.get('/counts', couponController.getCouponCounts);
router.get('/:id', couponController.getCouponById);
router.post('/', couponController.createCoupon);
router.post('/validate', couponController.validateCoupon);
router.put('/:id', couponController.updateCoupon);
router.delete('/:id', couponController.deleteCoupon);

module.exports = router;