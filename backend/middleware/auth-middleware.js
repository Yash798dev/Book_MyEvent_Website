const jwt=require("jsonwebtoken");

function isAdmin(req,res,next){
    if(req.user && req.user.isAdmin){
        next();
    }
    else{
        return res.status(403).send({
            error:"Forbidden",
        });
    }
}

function verifyToken(req, res, next) {
    const token = req.header("Authorization");
    if (!token) {
      return res.status(401).send({ error: "Access Denied. No token provided." });
    }
    try {
      const decoded = jwt.verify(token.replace("Bearer ", process.env.JWT_SECRET), );  
      req.user = decoded; 
      next();  
    } catch (err) {
      return res.status(401).send({ error: "Invalid token." });
    }
  }


  function authenticate(req, res, next) {
    const token = req.headers.authorization?.split(' ')[1];
    if (!token) return res.status(401).json({ error: 'Unauthorized' });

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = { _id: decoded.userId }; 
    next();
}



const authMiddleware = (req, res, next) => {
  const token = req.headers.authorization;
  if (!token) {
      return res.status(401).json({ message: "Unauthorized: No token provided" });
  }

  try {
      const decoded = jwt.verify(token.split(" ")[1], process.env.JWT_SECRET);
      req.userEmail = decoded.email; 
      next();
  } catch (error) {
      return res.status(401).json({ message: "Unauthorized: Invalid token" });
  }
};
module.exports={verifyToken,isAdmin,authenticate,authMiddleware}
