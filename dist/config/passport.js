"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.passportConfig = void 0;
const passport_jwt_1 = require("passport-jwt");
const database_1 = require("./database");
const opts = {
    jwtFromRequest: passport_jwt_1.ExtractJwt.fromAuthHeaderAsBearerToken(),
    secretOrKey: process.env.JWT_SECRET || 'secret',
};
const passportConfig = (passport) => {
    passport.use(new passport_jwt_1.Strategy(opts, async (jwt_payload, done) => {
        try {
            const user = await database_1.prisma.user.findUnique({ where: { id: jwt_payload.id } });
            if (user) {
                return done(null, user);
            }
            return done(null, false);
        }
        catch (err) {
            return done(err, false);
        }
    }));
};
exports.passportConfig = passportConfig;
