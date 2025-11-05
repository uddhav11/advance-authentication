const { isCreditCard } = require('validator');
const supabase = require('../db/supabase')
const logger = require('../utils/logger')
const security= require('../utils/security') 

const GetProfile= async (req, res) => {
    try {
        res.json({
            user: {
                id: req.user.id,
                email: req.user.email,
                fristName: req.user.first_name,
                lastName: req.user.last_name,
                role: req.user.role,
                isVerified: req.user.is_verified,
                createdAt: req.user.created_at
            }
        });
    } catch (error) {
        logger.error('Get profile error:- ', error)
        return res.status(500).json({error: 'Internal server error in get profile'})
    }
}

const UpdateProfile= async (req, res) => {
    try {
        const {firstName, lastName}= req.body;

        const {data: user, error}= await supabase
        .from('users')
        .update({
            first_name: firstName,
            last_name: lastName,
            updated_at: new Date()
        })
        .eq('id', user.id)
        .select()
        .single()

        if(error){
            return res.status(401).json({error: 'update failed'})
        }

        res.json({
            message: 'Profile updated successfully',
            user: {
                id: user.id,
                email: user.email,
                firstName: user.first_name,
                lastName: user.last_name,
                role: user.role
            }
        });


    } catch (error) {
        logger.error('Update profile error:- ', error)
        return res.status(500).json({error: 'internal server error in update profile'})
    }
}


const ChangePassword= async (req, res) => {
    try {
        const {currentPassword, newPassword}= req.body;

        const isValid= await security.comparePassword(currentPassword, req.user.password)
        if (!isValid){
            return res.status(400).json({error: 'Incorrect password'})
        }

        const hashedPassword= security.hashPassword(newPassword)


        await supabase
        .from('users')
        .update({
            password: hashedPassword,
            password_changed_at: new Date()
        })
        .eq('id', req.user.id);

        logger.info(`Password changed for:- ${req.user.email}`)
        res.json({message: 'Password changed successfully'});
    } catch (error) {
        logger.error('Change password error:- ', error)
        return res.status(500).json({error: 'internal server error in change password'})
    }
}

module.exports= {
    ChangePassword,
    GetProfile,
    UpdateProfile
}