export function hasRole(...allowedRole) {
    return (req, res, next) => {
        if (!req.session.user) { // sikkerhedsbackup
            return res.status(401).json({
                message: "Not authenticated"
            });
        }

        if (!allowedRole.includes(req.session.user.role)) {
            return res.status(403).json({
                message: "Forbidden"
            });
        }

        next();
    };
}