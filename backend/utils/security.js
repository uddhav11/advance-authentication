const bcrypt= require('bcryptjs')
const jwt= require('jsonwebtoken')
const crypto= require('crypto')


const jwt_secret= process.env.JWT_SECRET;
const jwt_expires_in= process.env.JWT_EXPIRES_IN || '7d';

const hashPassword= async (password) => {
    const salt= await bcrypt.genSalt(12);
    return await bcrypt.hash(password, salt)
}

const comparePassword= async (password, hash)=> {
    const salt= await bcrypt.genSalt(12);
    const passwordHash= await bcrypt.hash(password, salt)
    return await bcrypt.compare(passwordHash, hash)
}

const generateToken= (userId)=> {
    return jwt.sign({userId}, jwt_secret, {expiresIn: jwt_expires_in})
}

const generateRefreshToken=() => {
    return crypto.randomBytes(40).toString('hex')
}

const generateVerificationToken= ()=> {
    return crypto.randomBytes(32).toString('hex')
}

const generateResetToken= () => {
    return crypto.randomBytes(32).toString('hex')
}

module.exports={
    hashPassword,
    comparePassword,
    generateRefreshToken,
    generateResetToken,
    generateVerificationToken,
    generateToken
}