const rateLimitConfig= {
    auth: {
        windowMs: 15*60*1000,
        max: 5,
        message: 'too many authentication attemps, please try again later',
    },
    general: {
        windowMs: 15*60*1000,
        max: 100
    }
};

module.exports= rateLimitConfig;
