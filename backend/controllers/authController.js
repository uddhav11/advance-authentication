const supabase = require("../db/supabase");
const security = require("../utils/security");
const emailService = require("../utils/emailService");
const logger = require("../utils/logger");
const { log } = require("winston");

const Register = async (req, res) => {
  try {
    const { email, password, firstName, lastName } = req.body;
    console.log('this is select', email, password, firstName, lastName)

    const { data: existingUser } = await supabase
      .from("users")
      .select("id")
      .eq("email", email)
      .single();
    console.log('existing user', existingUser)
    if (existingUser) {
      return res.status(409).json({ error: "user already exists" });
    }

    const hashedPassword = await security.hashPassword(password);
    const verificationToken = security.generateVerificationToken();
    console.log('this is insert')

    const { data: user, error } = await supabase
      .from("users")
      .insert({
        email,
        password: hashedPassword,
        first_name: firstName,
        last_name: lastName,
        verification_token: verificationToken,
        verification_token_expires: new Date(Date.now() + 24 * 60 * 60 * 1000),
      })
      .select()
      .single();
      console.log('this is error:- ', error)
    if (error) {
      logger.error("registration error", error);
      return res.status(500).json({ error: "Registration failed" });
    }
    console.log('this is after logger')
    await emailService.sendVerificationEmail(email, verificationToken);

    logger.info(`user registered:- ${email}`);
    console.log('this is after logger 2')
    res
      .status(201)
      .json({ message: "user registered successfully", userId: user.id });
  } catch (error) {
    logger.error("Registration error: ", error);
    res.status(500).json({ error: "internal server error in register" });
  }
};

const Login = async (req, res) => {
  try {
    const { email, password } = req.body;
    console.log('the email and password are:- ', email, password)

    const { data: user, error } = await supabase
      .from("users")
      .select("*")
      .eq("email", email)
      .single();

      console.log('the user and error are:- ', user, error)

    if (error || !user) {
      return res.status(401).json({ error: "Invalid credentials" });
    }

    // if (!user.is_verified) {
    //   return res.status(401).json({ error: "please verify your email first" });
    // }

    if (!user.is_active) {
      return res.status(401).json({ error: "Account deactivated" });
    }

    const isValidPassword = await security.comparePassword(
      password,
      user.password
    );
    // if (!isValidPassword) {
    //   return res.status(401).json({ error: "invalid credentials" });
    // }

    console.log('after isValidPassword', isValidPassword)

    await supabase
      .from("users")
      .update({ last_login: new Date() })
      .eq("id", user.id);

    const token = security.generateToken(user.id);
    const refreshToken = security.generateRefreshToken();

    await supabase.from("refresh_tokens").insert({
      user_id: user.id,
      token: refreshToken,
      expires_at: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
    });

    logger.info(`user logges in: ${email} in ${Date.now()}`);

    console.log('after logger info')

    res.status(201).json({
      token,
      refreshToken,
      user: {
        id: user.id,
        email: user.email,
        firstName: user.first_name,
        lastName: user.last_name,
        role: user.role,
      },
    });
  } catch (error) {
    logger.error("login error:- ", error);
    return res
      .status(500)
      .json({ error: `internal server error in login:- ${error}` });
  }
};

const VerifyEmail = async (req, res) => {
  try {
    const { token } = req.body;

    const { data: user, error } = await supabase
      .from("users")
      .select("*")
      .eq("verification_token", token)
      .gt("verification_token_expires", new Date())
      .single();


      if(error || !user){
        return res.status(400).json({error: 'Invalid or expires verification token'});
      }

      await supabase
      .from('users')
      .update({
        is_verified: true,
        verification_token: null,
        verification_token_expires: null,
        verified_at: new Date()
      })
      .eq('id', user.id);

      logger.info(`Email verified: ${user.email}`)
      res.jsn({message: 'Email verified successfully'})

  } catch (error) {
    logger.error('Email verification failed', error)
    return res.status(500).json({error: 'internal server error in verifyemail'})
  }
};

const ForgotPassword= async (req, res) => {
    try {
        const {email}= req.body;

        const {data: user, error}= await supabase
        .from('users')
        .select('id email')
        .eq('email', email)
        .single();



        if(error || !user){
            return res.status(401).json({message: 'if email exists, a reset email has been send'})
        }

        const resetToken= security.generateResetToken();
        const resetTokenExpires= new Date(Date.now()+ 60*60*1000);

        await supabase
        .from('users')
        .update({
            reset_token: resetToken,
            reset_token_expires: resetTokenExpires
        })
        .eq('id', user.id)

        await emailService.sendPasswordResetEmail(email, resetToken)

        logger.info(`Password reset requested for : ${email}`)
        res.json({message: 'If email exists, a password reset link has been send'})
    } catch (error) {
        logger.error('Forgot password error:- ', error)
        return res.status(500).json({error: 'internal server error in forgot password'})
    }
}




const ResetPassword= async (req, res) => {
    try {
        const {token, newPassword}= res.body;

        const {data: user, error}= await supabase
        .from('users')
        .select('*')
        .eq('reset_token', token)
        .gt('reset_token_expires', new Date())
        .single();

        if(!user || error){
            return res.status(400).json({error: 'Invalid or expired reset token'});
        }


        const hashedPassword= await security.hashPassword(newPassword);

        await supabase
        .from('users')
        .update({
            password: hashedPassword,
            reset_token: null,
            reset_token_expires: null,
            password_changed_at: new Date()
        })
        .eq('id', user.id);

        logger.info(`Password reset for ${user.email} `)
        res.json({message: 'Password reset successful'});
    } catch (error) {
        logger.error('password reset error:- ', error)
        return res.status(500).json({error: 'internal server error in reset password'})
    }
}


const RefreshToken= async (req, res) => {
    try {
        const {refreshToken}= req.body;

        const {data: tokenRecord, error}= await supabase
        .from('refresh_token')
        .select('*')
        .eq('token', refreshToken)
        .gt('expires_at', new Date())
        .single();

        if(error || !tokenRecord){
            return res.status(401).json({error: 'Invalid refresh token'})
        }

        const newAccessToken= security.generateToken(tokenRecord.user_id)
        const newRefreshToken = security.generateRefreshToken();


        await supabase
        .from('refresh_token')
        .update({
            token: newRefreshToken,
            expires_at: new Date(Date.now()+7*24*60*60*1000)
        })
        .eq('id', tokenRecord.id);

        res.json({
            token: newAccessToken,
            refreshToken: newRefreshToken
        });

    } catch (error) {
        logger.error('Token refresh error:- ', error)
        return res.status(500).json({error: 'Internal server error in refresh token'})
    }
}

const Logout= async (req, res) => {
    try {
        const {refreshToken}= req.body;

        if(refreshToken){
            await supabase
            .from('refresh_token')
            .delete()
            .eq('token', refreshToken);
        }

        logger.info(`User logges out:- ${req.user.email}`)
        res.status(201).jons({message: 'Logged out successfully'})
    } catch (error) {
        logger.error('Logour error:- ', error)
        return res.status(500).json({error: 'Internal server error in logout'})
    }
}



module.exports={
    Login,
    Register,
    VerifyEmail,
    ForgotPassword,
    ResetPassword,
    RefreshToken,
    Logout
}