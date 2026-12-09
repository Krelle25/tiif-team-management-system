export function isAuthenticated (req, res, next) {
    if (!req.session.user) {
        return res.status(401).json({
            message: "Not authenticated"
        });
    }

    next(); // if logged in, request goes to route
}