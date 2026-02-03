"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const users_service_1 = require("./users.service");
const passport_1 = __importDefault(require("passport"));
const router = (0, express_1.Router)();
const userService = new users_service_1.UserService();
router.get('/profile', passport_1.default.authenticate('jwt', { session: false }), async (req, res) => {
    try {
        const userId = req.user.id;
        const profile = await userService.getProfile(userId);
        res.json(profile);
    }
    catch (error) {
        res.status(500).json({ error: error.message });
    }
});
router.post('/verification', passport_1.default.authenticate('jwt', { session: false }), async (req, res) => {
    try {
        const userId = req.user.id;
        const { document_url, document_type } = req.body;
        const result = await userService.uploadVerificationDocument(userId, document_url, document_type);
        res.json(result);
    }
    catch (error) {
        res.status(400).json({ error: error.message });
    }
});
exports.default = router;
