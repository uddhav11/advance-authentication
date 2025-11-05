const express= require('express')
const router= express.Router()
const userController= require('../controllers/userController')
const {validateLogin, validateRegistration, sanatizeInput}= require('../middleware/validation')
const {createAuthLimiter}= require('../middleware/rateLimiter')
const {authenticationToken}= require('../middleware/auth')


router.use(authenticationToken)


router.get('/profile', userController.GetProfile)
router.put('/profile', sanatizeInput, userController.UpdateProfile)
router.post('/change-password', sanatizeInput, userController.ChangePassword)




module.exports= router