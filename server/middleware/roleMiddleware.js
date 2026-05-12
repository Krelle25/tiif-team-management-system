export function hasRole(...allowedRole) {
    return (req, res, next) => {
        if (!allowedRole.includes(req.session.user.role)) {
            return res.status(403).json({
                message: "Forbidden"
            });
        }

        next();
    };
}