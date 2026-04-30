const couponModel = require('../models/coupon.model');

class CouponController {
    // Create coupon
    async createCoupon(req, res) {
        console.log('📝 createCoupon called');
        
        try {
            console.log('📦 Body:', req.body);

            // Prepare coupon data
            const couponData = {
                coupon_code: req.body.coupon_code || '',
                coupon_title: req.body.coupon_title || '',
                type: req.body.type || 'percentage',
                amount: parseFloat(req.body.amount) || 0,
                description: req.body.description || '',
                valid_from: req.body.valid_from || null,
                valid_to: req.body.valid_to || null,
                display_front: req.body.display_front === 'true' || req.body.display_front === true,
                created_by: req.body.created_by || '1',
                modified_by: req.body.modified_by || '1'
            };

            // Check if coupon code already exists
            const existingCoupon = await couponModel.getCouponByCode(couponData.coupon_code);
            if (existingCoupon) {
                return res.status(400).json({
                    success: false,
                    message: 'Coupon code already exists'
                });
            }

            // Validate dates
            if (couponData.valid_from && couponData.valid_to) {
                const fromDate = new Date(couponData.valid_from);
                const toDate = new Date(couponData.valid_to);
                
                if (fromDate > toDate) {
                    return res.status(400).json({
                        success: false,
                        message: 'Valid From date must be before Valid To date'
                    });
                }
            }

            // Validate amount based on type
            if (couponData.type === 'percentage') {
                if (couponData.amount < 0 || couponData.amount > 100) {
                    return res.status(400).json({
                        success: false,
                        message: 'Percentage amount must be between 0 and 100'
                    });
                }
            } else {
                if (couponData.amount < 0) {
                    return res.status(400).json({
                        success: false,
                        message: 'Amount must be positive'
                    });
                }
            }

            // Create coupon in database
            console.log('💾 Saving to database...');
            console.log('📤 Data being sent to model:', couponData);
            
            const newCoupon = await couponModel.createCoupon(couponData);
            console.log('✅ Coupon saved to database:', newCoupon);

            res.status(201).json({
                success: true,
                message: 'Coupon created successfully',
                data: newCoupon
            });

        } catch (error) {
            console.error('❌ Error in createCoupon:', error);
            res.status(500).json({
                success: false,
                message: 'Error creating coupon',
                error: error.message
            });
        }
    }

    // Get all coupons
    async getAllCoupons(req, res) {
        try {
            console.log('📝 getAllCoupons called');
            
            const page = parseInt(req.query.page) || 1;
            const limit = parseInt(req.query.limit) || 10;
            const search = req.query.search || '';

            console.log('📋 Fetching from database with params:', { page, limit, search });
            
            const result = await couponModel.getAllCoupons(page, limit, { search });
            console.log('✅ Database result:', result);
            
            res.status(200).json({
                success: true,
                message: 'Coupons retrieved successfully',
                data: result
            });
            
        } catch (error) {
            console.error('❌ Error in getAllCoupons:', error);
            res.status(500).json({
                success: false,
                message: 'Error retrieving coupons',
                error: error.message
            });
        }
    }

    // Get coupon by ID
    async getCouponById(req, res) {
        try {
            const couponId = parseInt(req.params.id);
            
            console.log(`📝 getCouponById called for ID: ${couponId}`);
            
            const coupon = await couponModel.getCouponById(couponId);
            
            if (!coupon) {
                return res.status(404).json({
                    success: false,
                    message: 'Coupon not found'
                });
            }
            
            res.json({
                success: true,
                message: 'Coupon retrieved successfully',
                data: coupon
            });
        } catch (error) {
            console.error('❌ Error in getCouponById:', error);
            res.status(500).json({
                success: false,
                message: 'Error retrieving coupon',
                error: error.message
            });
        }
    }

// Update coupon - FIXED
async updateCoupon(req, res) {
  console.log('📝 updateCoupon called');
  
  try {
    const couponId = parseInt(req.params.id);
    console.log(`📦 Update data for ID: ${couponId}`, req.body);

    // Prepare update data
    const updateData = { ...req.body };
    
    // ✅ FIX: Remove system fields that backend will handle
    delete updateData.created_by;
    delete updateData.created_on;
    delete updateData.modified_on;
    
    // Convert string booleans to actual booleans
    if (updateData.display_front !== undefined) {
      updateData.display_front = updateData.display_front === 'true' || updateData.display_front === true;
    }
    
    // Convert amount to float
    if (updateData.amount !== undefined) {
      updateData.amount = parseFloat(updateData.amount);
    }

    // Validate dates if both are provided
    if (updateData.valid_from && updateData.valid_to) {
      const fromDate = new Date(updateData.valid_from);
      const toDate = new Date(updateData.valid_to);
      
      if (fromDate > toDate) {
        return res.status(400).json({
          success: false,
          message: 'Valid From date must be before Valid To date'
        });
      }
    }

    // Validate amount based on type
    if (updateData.type === 'percentage') {
      const amount = parseFloat(updateData.amount);
      if (amount < 0 || amount > 100) {
        return res.status(400).json({
          success: false,
          message: 'Percentage amount must be between 0 and 100'
        });
      }
    } else {
      if (updateData.amount < 0) {
        return res.status(400).json({
          success: false,
          message: 'Amount must be positive'
        });
      }
    }

    console.log('📤 Data being sent to model:', updateData);
    
    const updatedCoupon = await couponModel.updateCoupon(couponId, updateData);
    
    res.json({
      success: true,
      message: 'Coupon updated successfully',
      data: updatedCoupon
    });
  } catch (error) {
    console.error('❌ Error in updateCoupon:', error);
    console.error('❌ Error stack:', error.stack);
    res.status(500).json({
      success: false,
      message: 'Error updating coupon',
      error: error.message,
      details: process.env.NODE_ENV === 'development' ? error.stack : undefined
    });
  }
}

    // Delete coupon
    async deleteCoupon(req, res) {
        try {
            const couponId = parseInt(req.params.id);
            
            console.log(`📝 deleteCoupon called for ID: ${couponId}`);
            
            await couponModel.deleteCoupon(couponId, '1');
            
            res.json({
                success: true,
                message: 'Coupon deleted successfully'
            });
        } catch (error) {
            console.error('❌ Error in deleteCoupon:', error);
            res.status(500).json({
                success: false,
                message: 'Error deleting coupon',
                error: error.message
            });
        }
    }

    // Get coupon counts
    async getCouponCounts(req, res) {
        try {
            console.log('📝 getCouponCounts called');
            
            const counts = await couponModel.getCouponCounts();
            console.log('✅ Database counts:', counts);
            
            res.json({
                success: true,
                message: 'Counts retrieved successfully',
                data: counts
            });
        } catch (error) {
            console.error('❌ Error in getCouponCounts:', error);
            res.status(500).json({
                success: false,
                message: 'Error retrieving counts',
                error: error.message
            });
        }
    }

    // Validate coupon
    async validateCoupon(req, res) {
        try {
            const { coupon_code } = req.body;
            
            if (!coupon_code) {
                return res.status(400).json({
                    success: false,
                    message: 'Coupon code is required'
                });
            }

            const coupon = await couponModel.getCouponByCode(coupon_code);
            
            if (!coupon) {
                return res.status(404).json({
                    success: false,
                    message: 'Coupon not found'
                });
            }

            // Check if coupon is active
            if (!coupon.active) {
                return res.status(400).json({
                    success: false,
                    message: 'Coupon is not active'
                });
            }

            // Check if coupon is valid based on dates
            const currentDate = new Date();
            const validFrom = new Date(coupon.valid_from);
            const validTo = new Date(coupon.valid_to);

            if (currentDate < validFrom || currentDate > validTo) {
                return res.status(400).json({
                    success: false,
                    message: 'Coupon is not valid at this time'
                });
            }

            res.json({
                success: true,
                message: 'Coupon is valid',
                data: {
                    coupon_code: coupon.coupon_code,
                    type: coupon.type,
                    amount: coupon.amount,
                    coupon_title: coupon.coupon_title
                }
            });
        } catch (error) {
            console.error('❌ Error in validateCoupon:', error);
            res.status(500).json({
                success: false,
                message: 'Error validating coupon',
                error: error.message
            });
        }
    }
}

module.exports = new CouponController();