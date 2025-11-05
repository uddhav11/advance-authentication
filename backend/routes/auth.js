const express= require('express')
const router= express.Router()
const authController= require('../controllers/authController')
const {validateLogin, validateRegistration, sanatizeInput}= require('../middleware/validation')
const {createAuthLimiter}= require('../middleware/rateLimiter')


router.post('/register',
    createAuthLimiter,
    sanatizeInput,
    validateRegistration,
    authController.Register
)


router.post('/login',
    createAuthLimiter,
    sanatizeInput,
    validateLogin,
    authController.Login
)

router.post('/verify-email', authController.VerifyEmail)
router.post('/forgot-password', createAuthLimiter, authController.ForgotPassword)
router.post('/reset-password', authController.ResetPassword)
router.post('/refresh-token', authController.RefreshToken)
router.post('/logout', authController.Logout)


module.exports= router