const rateLimit= require('express-rate-limit')
const rateLimitConfig= require('../config/rateLimit.js')

const createAuthLimiter= rateLimit({
    ...rateLimitConfig.auth,
    handler: (req, res) => {
        res.status(429).json({
            error: rateLimitConfig.auth.message,
            retryAfter: Math.ceil(rateLimitConfig.auth.windowMs/1000)
        })
    }
})


const createGeneralLimiter= rateLimit({
    ...rateLimitConfig.general,
    handler: (req, res) => {
        res.status(429).json({
            error: 'too many requests',
            retryAfter: Math.ceil(rateLimitConfig.general.windowMs/1000)
        })
    }
})


module.exports= {createAuthLimiter, createGeneralLimiter}