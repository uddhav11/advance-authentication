const jwt = require("jsonwebtoken");
const supabase = require("../db/supabase.js");

const jwt_secret = process.env.JWT_SECRET;

const authenticationToken = async (req, res, next) => {
  try {
    const authHeader = req.headers["authorization"];
    console.log("this is the req:- ", req);
    const token = authHeader && authHeader.split(" ")[1];

    if (!tokne) {
      return res.status(401).json({ error: "Access token requires" });
    }

    const decoded = jwt.verify(token, jwt_secret);

    const { data: user, error } = await supabase
      .from("user")
      .select("*")
      .eq("id", decoded.userId)
      .single()

    if(error || !user){
        return res.status(401).json({error: 'Invalid token'})
    }

    if(!user.is_active){
        return res.status(401).json({error: 'Account deactivated'});
    }

    res.user= user;
    next();

  } catch (error) {
    return res.status(500).json({error: 'error in authenticationToken component'})
  }
};


const requireRoles= (roles) => {
    return (req, res, next) => {
        if(!req.user || !roles.includes(req.user.role)){
            return res.status(403).json({error: 'Insufficent permission'});
        }
        next();
    }
}

module.exports= {authenticationToken, requireRoles}